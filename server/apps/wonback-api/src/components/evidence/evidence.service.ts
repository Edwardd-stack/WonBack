import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import type { FileUpload } from 'graphql-upload/processRequest.mjs';
import { Model, type QueryFilter, Types } from 'mongoose';
import { AI_TIMEOUT_MS, FILE_LINK_SECONDS, getEvidenceDir, MAX_EVIDENCE_BYTES } from '../../libs/config.js';
import { Evidence, Evidences, SignedUrl } from '../../libs/dto/evidence/evidence.js';
import {
	EvidenceDataConfirmInput,
	EvidenceInput,
	EvidencesInquiry,
	EvidenceUpdate,
} from '../../libs/dto/evidence/evidence.input.js';
import { CaseEventType } from '../../libs/enums/case.enum.js';
import { Message } from '../../libs/enums/common.enum.js';
import { AiStatus } from '../../libs/enums/evidence.enum.js';
import { ConsentScope } from '../../libs/enums/consultation.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { createFileLink, type FileLink, isValidFileLink } from '../../libs/file-link.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { detectFileType, readUpload } from '../../libs/upload.js';
import { AiService } from '../ai/ai.service.js';
import { ACTIVE_STATUSES } from '../case/case-status.js';
import { agentOf, CaseAccessService, type Viewer } from '../case/case-access.service.js';
import { CaseEventService } from '../case/case-event.service.js';
import { CaseService } from '../case/case.service.js';
import { WorkplaceService } from '../workplace/workplace.service.js';
import { EXTRACTED_FIELDS, EXTRACTION_INSTRUCTION, schemaFor, toEvidenceData } from './evidence-extraction.js';

const pathOf = (fileKey: string): string => join(getEvidenceDir(), fileKey);

@Injectable()
export class EvidenceService {
	private readonly secret: string;

	constructor(
		@InjectModel('Evidence') private readonly evidenceModel: Model<Evidence>,
		private readonly workplaceService: WorkplaceService,
		private readonly caseService: CaseService,
		private readonly caseEventService: CaseEventService,
		private readonly caseAccessService: CaseAccessService,
		private readonly aiService: AiService,
		config: ConfigService,
	) {
		this.secret = config.getOrThrow<string>('SECRET_TOKEN');
	}

	public async evidenceUploader(memberId: Types.ObjectId, file: FileUpload, input: EvidenceInput): Promise<Evidence> {
		const { evidenceMaskConfirmed: _, workplaceId, ...fields } = input;
		const workplace = await this.workplaceService.findMine(memberId, workplaceId);
		if (input.caseId) await this.checkCase(memberId, input.caseId, workplace._id);
		const content = await readUpload(file, MAX_EVIDENCE_BYTES);
		const type = detectFileType(content);
		if (!type) throw new BadRequestException(Message.PROVIDE_ALLOWED_DOCUMENT);

		const evidenceFileKey = `${randomUUID()}.${type.ext}`;
		await mkdir(getEvidenceDir(), { recursive: true, mode: 0o700 });
		await writeFile(pathOf(evidenceFileKey), content, { mode: 0o600 });
		try {
			const evidence = await this.evidenceModel.create({
				...fields,
				memberId,
				workplaceId: workplace._id,
				evidenceFileKey,
				evidenceMime: type.mime,
				evidenceSize: content.length,
				evidenceHash: createHash('sha256').update(content).digest('hex'),
				evidenceMaskConfirmedAt: new Date(),
			});
			return evidence.toObject();
		} catch (err) {
			await rm(pathOf(evidenceFileKey), { force: true });
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.USED_EVIDENCE_FILE);
			throw err;
		}
	}

	public async updateEvidence(memberId: Types.ObjectId, input: EvidenceUpdate): Promise<Evidence> {
		const { _id, ...fields } = input;
		if (fields.caseId !== undefined) {
			const current = await this.findMine(memberId, _id);
			if (String(current.caseId) !== String(fields.caseId)) await this.checkNotFiled(memberId, current);
			if (fields.caseId) await this.checkCase(memberId, fields.caseId, current.workplaceId);
		}
		// The values belong to one kind of document.
		const reset = { aiStatus: AiStatus.NONE, aiData: null, confirmedData: null, confirmedAt: null };
		const isOtherType =
			fields.evidenceType !== undefined && (await this.findMine(memberId, _id)).evidenceType !== fields.evidenceType;
		const changes = isOtherType ? { ...fields, ...reset } : fields;
		const evidence = await this.evidenceModel
			.findOneAndUpdate({ _id, memberId, deletedAt: null }, { $set: changes }, { returnDocument: 'after' })
			.lean<Evidence>()
			.exec();
		if (!evidence) throw new NotFoundException(Message.NO_DATA_FOUND);
		return evidence;
	}

	/** Reads the document with the AI. The answer is only a suggestion until the worker has confirmed it. */
	public async extractEvidence(memberId: Types.ObjectId, evidenceId: Types.ObjectId): Promise<Evidence> {
		const { evidenceType, evidenceMime, evidenceFileKey } = await this.findMine(memberId, evidenceId);
		const fields = EXTRACTED_FIELDS[evidenceType];
		if (!fields) throw new BadRequestException(Message.WRONG_AI_DOCUMENT);

		// One request at a time. A run that never ended, because the server stopped, does not block the next one.
		const aiStartedAt = new Date();
		const started = await this.evidenceModel
			.updateOne(
				{
					_id: evidenceId,
					deletedAt: null,
					$or: [
						{ aiStatus: { $ne: AiStatus.PROCESSING } },
						{ aiStartedAt: { $lt: new Date(Date.now() - 2 * AI_TIMEOUT_MS) } },
					],
				},
				{ $set: { aiStatus: AiStatus.PROCESSING, aiStartedAt } },
			)
			.exec();
		if (!started.modifiedCount) throw new ConflictException(Message.AI_ALREADY_RUNNING);

		const finish = async (changes: Partial<Evidence>): Promise<Evidence | null> =>
			await this.evidenceModel
				.findOneAndUpdate({ _id: evidenceId, aiStartedAt, evidenceType, deletedAt: null }, { $set: changes })
				.setOptions({ returnDocument: 'after' })
				.lean<Evidence>()
				.exec();
		try {
			const answer = await this.aiService.ask(memberId, 'EVIDENCE', async () => ({
				instruction: EXTRACTION_INSTRUCTION,
				input: [
					{
						type: evidenceMime === 'application/pdf' ? 'document' : 'image',
						mime_type: evidenceMime,
						data: (await readFile(pathOf(evidenceFileKey))).toString('base64'),
					},
				],
				schema: schemaFor(fields),
			}));
			const evidence = await finish({ aiStatus: AiStatus.DONE, aiData: toEvidenceData(fields, answer) });
			if (!evidence) throw new ConflictException(Message.CHANGED_MEANWHILE);
			return evidence;
		} catch (err) {
			await finish({ aiStatus: AiStatus.FAILED });
			throw err;
		}
	}

	public async confirmEvidenceData(memberId: Types.ObjectId, input: EvidenceDataConfirmInput): Promise<Evidence> {
		const { evidenceType } = await this.findMine(memberId, input._id);
		const fields = EXTRACTED_FIELDS[evidenceType];
		if (!fields) throw new BadRequestException(Message.WRONG_AI_DOCUMENT);
		const evidence = await this.evidenceModel
			.findOneAndUpdate(
				{ _id: input._id, memberId, evidenceType, deletedAt: null },
				{ $set: { confirmedData: toEvidenceData(fields, input.data), confirmedAt: new Date() } },
				{ returnDocument: 'after' },
			)
			.lean<Evidence>()
			.exec();
		if (!evidence) throw new ConflictException(Message.CHANGED_MEANWHILE);
		return evidence;
	}

	/** The record stays, but the file is erased: it is a personal document and its owner no longer wants it here. */
	public async removeEvidence(memberId: Types.ObjectId, evidenceId: Types.ObjectId): Promise<Evidence> {
		await this.checkNotFiled(memberId, await this.findMine(memberId, evidenceId));
		const evidence = await this.evidenceModel
			.findOneAndUpdate(
				{ _id: evidenceId, memberId, deletedAt: null },
				{ $set: { deletedAt: new Date() } },
				{ returnDocument: 'after' },
			)
			.lean<Evidence>()
			.exec();
		if (!evidence) throw new NotFoundException(Message.NO_DATA_FOUND);
		await rm(pathOf(evidence.evidenceFileKey), { force: true });
		return evidence;
	}

	/** A specialist sees only what the worker has added to the case. */
	public async getEvidences(viewer: Viewer, input: EvidencesInquiry): Promise<Evidences> {
		const { page, limit, direction = -1, search } = input;
		const match: QueryFilter<Evidence> = { memberId: viewer._id, deletedAt: null };
		if (viewer.memberType === MemberType.AGENT) {
			if (!search.caseId) throw new NotFoundException(Message.NO_DATA_FOUND);
			match.memberId = (await this.caseAccessService.findFor(viewer, search.caseId, ConsentScope.EVIDENCE)).memberId;
		}
		if (search.workplaceId) match.workplaceId = search.workplaceId;
		if (search.caseId) match.caseId = search.caseId;
		if (search.evidenceType) match.evidenceType = search.evidenceType;
		const [list, total] = await Promise.all([
			this.evidenceModel
				.find(match)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Evidence[]>()
				.exec(),
			this.evidenceModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	public async getEvidenceUrl(viewer: Viewer, evidenceId: Types.ObjectId): Promise<SignedUrl> {
		const evidence = await this.findFor(viewer, evidenceId);
		if (evidence.caseId) {
			// Recorded before the link is given out, so a document of a case is never opened without a trace.
			const { EVIDENCE_VIEWED } = CaseEventType;
			await this.caseEventService.recordView(EVIDENCE_VIEWED, evidence.caseId, viewer._id, evidence._id);
		}
		const expiresAt = new Date(Date.now() + FILE_LINK_SECONDS * 1000);
		const viewerId = viewer.memberType === MemberType.AGENT ? String(viewer._id) : undefined;
		return { url: createFileLink(this.secret, 'evidences', String(evidence._id), expiresAt, viewerId), expiresAt };
	}

	/** Used by the link, so there is no token here: the signature is the permission of the owner. */
	public async openByLink(link: FileLink) {
		if (!isValidFileLink(this.secret, 'evidences', link, new Date())) {
			throw new NotFoundException(Message.LINK_EXPIRED);
		}
		// The consent may have ended since the link was made.
		if (link.viewer) await this.findFor(agentOf(link.viewer), new Types.ObjectId(link.id));
		const evidence = await this.evidenceModel.findOne({ _id: link.id, deletedAt: null }).lean<Evidence>().exec();
		const content = evidence && (await readFile(pathOf(evidence.evidenceFileKey)).catch(() => null));
		if (!content) throw new NotFoundException(Message.NO_DATA_FOUND);
		return { content, mime: evidence.evidenceMime };
	}

	private async findFor(viewer: Viewer, evidenceId: Types.ObjectId): Promise<Evidence> {
		if (viewer.memberType !== MemberType.AGENT) return await this.findMine(viewer._id, evidenceId);
		const evidence = await this.evidenceModel.findOne({ _id: evidenceId, deletedAt: null }).lean<Evidence>().exec();
		if (!evidence?.caseId) throw new NotFoundException(Message.NO_DATA_FOUND);
		await this.caseAccessService.findFor(viewer, evidence.caseId, ConsentScope.EVIDENCE);
		return evidence;
	}

	private async checkCase(memberId: Types.ObjectId, caseId: string, workplaceId: Types.ObjectId): Promise<void> {
		const target = await this.caseService.findMine(memberId, caseId);
		if (!ACTIVE_STATUSES.includes(target.caseStatus) || !target.workplaceId.equals(workplaceId)) {
			throw new BadRequestException(Message.WRONG_EVIDENCE_CASE);
		}
	}

	/** What was filed stays complete. */
	private async checkNotFiled(memberId: Types.ObjectId, { caseId }: Evidence): Promise<void> {
		if (caseId && (await this.caseService.findMine(memberId, caseId)).filedAt) {
			throw new ConflictException(Message.EVIDENCE_IS_FILED);
		}
	}

	private async findMine(memberId: Types.ObjectId, evidenceId: Types.ObjectId | string): Promise<Evidence> {
		const evidence = await this.evidenceModel
			.findOne({ _id: evidenceId, memberId, deletedAt: null })
			.lean<Evidence>()
			.exec();
		if (!evidence) throw new NotFoundException(Message.NO_DATA_FOUND);
		return evidence;
	}
}
