import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { ID_NUMBER_PATTERN } from '../../libs/config.js';
import { Consultation, Consultations } from '../../libs/dto/consultation/consultation.js';
import {
	ConsultationAcceptInput,
	ConsultationProposalInput,
	ConsultationRequestInput,
	ConsultationsInquiry,
} from '../../libs/dto/consultation/consultation.input.js';
import type { ConsultationMessage } from '../../libs/dto/consultation/message.js';
import type { Member } from '../../libs/dto/member/member.js';
import { CaseEventType, CaseStatus } from '../../libs/enums/case.enum.js';
import { Message } from '../../libs/enums/common.enum.js';
import { ConsultationStatus } from '../../libs/enums/consultation.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { NotificationGroup, NotificationType } from '../../libs/enums/notification.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { AgentService } from '../agent/agent.service.js';
import type { Viewer } from '../case/case-access.service.js';
import { CaseEventService } from '../case/case-event.service.js';
import { CaseService } from '../case/case.service.js';
import { NotificationService } from '../notification/notification.service.js';

const { REQUESTED, ACCEPTED, REJECTED, CANCELED, FINISHED } = ConsultationStatus;

@Injectable()
export class ConsultationService {
	constructor(
		@InjectModel('Consultation') private readonly consultationModel: Model<Consultation>,
		@InjectModel('Message') private readonly messageModel: Model<ConsultationMessage>,
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly caseService: CaseService,
		private readonly caseEventService: CaseEventService,
		private readonly agentService: AgentService,
		private readonly notificationService: NotificationService,
	) {}

	/** The worker chooses a specialist and, in the same step, what this specialist may see. */
	public async requestConsultation(worker: Viewer, input: ConsultationRequestInput): Promise<Consultation> {
		const { caseId, agentId, consentScopes, consultationMessage } = input;
		const found = await this.caseService.findMine(worker._id, caseId);
		if (![CaseStatus.DRAFT, CaseStatus.SUBMITTED].includes(found.caseStatus)) {
			throw new ConflictException(Message.WRONG_CASE_STATUS);
		}
		const agent = await this.agentService.findVerified(agentId);
		const consultation = await this.create(worker, {
			caseId: found._id,
			workerId: worker._id,
			agentId: agent.memberId,
			consultationMessage,
			consentScopes,
			consentGivenAt: new Date(),
		});
		await this.recordConsent(consultation, CaseEventType.CONSENT_GIVEN);
		return consultation;
	}

	/** The specialist knows only the summary. The worker decides, so nothing is shared here. */
	public async proposeConsultation(agent: Viewer, input: ConsultationProposalInput): Promise<Consultation> {
		const { _id: caseId } = await this.caseService.getOpenCase(agent._id, input.caseId);
		const refused = { caseId, agentId: agent._id, requestedBy: MemberType.AGENT, consultationStatus: REJECTED };
		if (await this.consultationModel.exists(refused).exec()) {
			throw new ConflictException(Message.CONSULTATION_REFUSED);
		}
		const workerId = await this.caseService.getOwnerId(caseId);
		return await this.create(agent, {
			caseId,
			workerId,
			agentId: agent._id,
			consultationMessage: input.consultationMessage,
		});
	}

	/** Only the one who was asked can accept. The access of the specialist begins with the last write. */
	public async acceptConsultation(viewer: Viewer, input: ConsultationAcceptInput): Promise<Consultation> {
		const found = await this.findMine(viewer, input._id);
		this.checkTurn(found, viewer, false);
		const isWorker = viewer.memberType === MemberType.USER;
		if (isWorker && !input.consentScopes) throw new BadRequestException(Message.CONSENT_SCOPES_REQUIRED);
		await this.agentService.findVerified(found.agentId);

		const { caseId, workerId } = found;
		await this.caseService.startConsultation(workerId, caseId, viewer._id);
		const consent = isWorker ? { consentScopes: input.consentScopes, consentGivenAt: new Date() } : {};
		const accepted = await this.change(found, ACCEPTED, { ...consent, acceptedAt: new Date() }).catch(
			async (err: unknown) => {
				await this.caseService.endConsultation(workerId, caseId, viewer._id);
				throw err;
			},
		);
		await this.consultationModel
			.updateMany(
				{ caseId, consultationStatus: REQUESTED },
				{ $set: { consultationStatus: CANCELED, endedAt: new Date() } },
			)
			.exec();
		if (isWorker) await this.recordConsent(accepted, CaseEventType.CONSENT_GIVEN);
		return await this.announce(viewer, accepted);
	}

	public async rejectConsultation(viewer: Viewer, consultationId: Types.ObjectId): Promise<Consultation> {
		const found = await this.findMine(viewer, consultationId);
		this.checkTurn(found, viewer, false);
		return await this.announce(viewer, await this.change(found, REJECTED, { endedAt: new Date() }));
	}

	/** By the one who asked, before there is an answer. */
	public async cancelConsultation(viewer: Viewer, consultationId: Types.ObjectId): Promise<Consultation> {
		const found = await this.findMine(viewer, consultationId);
		this.checkTurn(found, viewer, true);
		const now = new Date();
		const isShared = found.consentGivenAt !== null;
		const canceled = await this.change(found, CANCELED, { endedAt: now, ...(isShared && { consentRevokedAt: now }) });
		if (isShared) await this.recordConsent(canceled, CaseEventType.CONSENT_REVOKED);
		return await this.withReader(viewer, canceled);
	}

	/** Needs no reason and no answer: every request of the specialist after this one is refused. */
	public async revokeConsent(worker: Viewer, consultationId: Types.ObjectId): Promise<Consultation> {
		const found = await this.findMine(worker, consultationId);
		if (found.consultationStatus !== ACCEPTED) throw new ConflictException(Message.WRONG_CONSULTATION_STATUS);
		const now = new Date();
		const revoked = await this.change(found, CANCELED, { consentRevokedAt: now, endedAt: now });
		await this.caseService.endConsultation(found.workerId, found.caseId, worker._id);
		await this.recordConsent(revoked, CaseEventType.CONSENT_REVOKED);
		return await this.announce(worker, revoked);
	}

	public async finishConsultation(viewer: Viewer, consultationId: Types.ObjectId): Promise<Consultation> {
		const found = await this.findMine(viewer, consultationId);
		if (found.consultationStatus !== ACCEPTED) throw new ConflictException(Message.WRONG_CONSULTATION_STATUS);
		const finished = await this.change(found, FINISHED, { endedAt: new Date() });
		await this.caseService.endConsultation(found.workerId, found.caseId, viewer._id);
		return await this.announce(viewer, finished);
	}

	public async getMyConsultations(viewer: Viewer, input: ConsultationsInquiry): Promise<Consultations> {
		const { page, limit, direction = -1, search } = input;
		const match: QueryFilter<Consultation> = this.partyOf(viewer);
		if (search.consultationStatus) match.consultationStatus = search.consultationStatus;
		if (search.caseId) match.caseId = search.caseId;
		const [found, total] = await Promise.all([
			this.consultationModel
				.find(match)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Consultation[]>()
				.exec(),
			this.consultationModel.countDocuments(match).exec(),
		]);
		return { list: await this.withReaders(viewer, found), metaCounter: [{ total }] };
	}

	public async getConsultation(viewer: Viewer, consultationId: Types.ObjectId): Promise<Consultation> {
		return await this.withReader(viewer, await this.findMine(viewer, consultationId));
	}

	/** For a third person it does not exist. */
	public async findMine(viewer: Viewer, consultationId: Types.ObjectId | string): Promise<Consultation> {
		const found = await this.consultationModel
			.findOne({ _id: consultationId, ...this.partyOf(viewer) })
			.lean<Consultation>()
			.exec();
		if (!found) throw new NotFoundException(Message.NO_DATA_FOUND);
		return found;
	}

	private partyOf({ _id, memberType }: Viewer): QueryFilter<Consultation> {
		return memberType === MemberType.AGENT ? { agentId: _id } : { workerId: _id };
	}

	private checkTurn({ consultationStatus, requestedBy }: Consultation, viewer: Viewer, isOwnRequest: boolean): void {
		if (consultationStatus !== REQUESTED) throw new ConflictException(Message.WRONG_CONSULTATION_STATUS);
		if ((requestedBy === viewer.memberType) !== isOwnRequest) {
			throw new ForbiddenException(Message.NOT_ALLOWED_REQUEST);
		}
	}

	private async create(viewer: Viewer, fields: Partial<Consultation>): Promise<Consultation> {
		if (ID_NUMBER_PATTERN.test(fields.consultationMessage ?? '')) {
			throw new BadRequestException(Message.HIDE_ID_NUMBER);
		}
		try {
			const created = await this.consultationModel.create({ ...fields, requestedBy: viewer.memberType });
			return await this.announce(viewer, created.toObject());
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.CONSULTATION_EXISTS);
			throw err;
		}
	}

	/** Only from the status that was read. Two answers at the same moment: the second one fails. */
	private async change(
		{ _id, consultationStatus }: Consultation,
		next: ConsultationStatus,
		fields: Partial<Consultation>,
	): Promise<Consultation> {
		const saved = await this.consultationModel
			.findOneAndUpdate(
				{ _id, consultationStatus },
				{ $set: { ...fields, consultationStatus: next } },
				{ returnDocument: 'after' },
			)
			.lean<Consultation>()
			.exec();
		if (!saved) throw new ConflictException(Message.CHANGED_MEANWHILE);
		return saved;
	}

	private async recordConsent(
		{ _id, caseId, workerId }: Consultation,
		eventType: CaseEventType.CONSENT_GIVEN | CaseEventType.CONSENT_REVOKED,
	): Promise<void> {
		await this.caseEventService.record({ caseId, actorId: workerId, eventType, eventRefId: _id });
	}

	/** Tells the other side. */
	private async announce(viewer: Viewer, consultation: Consultation): Promise<Consultation> {
		const { _id, workerId, agentId, consultationStatus } = consultation;
		await this.notificationService.send({
			recipientId: viewer.memberType === MemberType.AGENT ? workerId : agentId,
			notificationType: NotificationType.CONSULTATION,
			notificationGroup: NotificationGroup.CONSULTATION,
			notificationRefId: _id,
			detail: consultationStatus,
		});
		return await this.withReader(viewer, consultation);
	}

	private async withReader(viewer: Viewer, consultation: Consultation): Promise<Consultation> {
		return (await this.withReaders(viewer, [consultation]))[0];
	}

	private async withReaders(viewer: Viewer, list: Consultation[]): Promise<Consultation[]> {
		const [summaries, agents, members, unread] = await Promise.all([
			this.caseService.getSummaries(list.map(({ caseId }) => caseId)),
			this.agentService.getNames(list.map(({ agentId }) => agentId)),
			this.memberModel
				.find({ _id: { $in: list.map(({ workerId }) => workerId) } })
				.select('memberNick')
				.lean<Member[]>()
				.exec(),
			this.messageModel
				.aggregate<{ _id: Types.ObjectId; count: number }>([
					{
						$match: {
							consultationId: { $in: list.map(({ _id }) => _id) },
							senderId: { $ne: viewer._id },
							readAt: null,
						},
					},
					{ $group: { _id: '$consultationId', count: { $sum: 1 } } },
				])
				.exec(),
		]);
		const nicks = new Map(members.map(({ _id, memberNick }) => [String(_id), memberNick]));
		const counts = new Map(unread.map(({ _id, count }) => [String(_id), count]));
		return list.map((item) => {
			const agent = agents.get(String(item.agentId));
			const isKnown = viewer.memberType !== MemberType.AGENT || (item.acceptedAt && !item.consentRevokedAt);
			return Object.assign(item, {
				caseSummary: summaries.get(String(item.caseId)) ?? null,
				workerNick: isKnown ? (nicks.get(String(item.workerId)) ?? null) : null,
				agentName: agent?.agentName ?? '',
				agentType: agent?.agentType ?? null,
				unreadMessages: counts.get(String(item._id)) ?? 0,
			});
		});
	}
}
