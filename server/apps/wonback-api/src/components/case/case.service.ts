import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { addDays, type DateString, isWithin, toKstDate } from '@wonback/wage-engine';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { Case, CasePayment, Cases, CaseSummaries, CaseSummary } from '../../libs/dto/case/case.js';
import { CaseEvents, CaseEventsInquiry } from '../../libs/dto/case/case-event.js';
import {
	AllCasesInquiry,
	CaseFiledInput,
	CaseInput,
	CaseResolveInput,
	CaseUpdate,
	MyCasesInquiry,
	OpenCasesInquiry,
} from '../../libs/dto/case/case.input.js';
import type { PageInquiry } from '../../libs/dto/common/pagination.js';
import type { Consultation } from '../../libs/dto/consultation/consultation.js';
import type { Evidence } from '../../libs/dto/evidence/evidence.js';
import type { Workplace } from '../../libs/dto/workplace/workplace.js';
import { CaseEventType, CaseStatus } from '../../libs/enums/case.enum.js';
import { Message } from '../../libs/enums/common.enum.js';
import { ConsultationStatus } from '../../libs/enums/consultation.enum.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { NotificationGroup, NotificationType } from '../../libs/enums/notification.enum.js';
import { AgentService } from '../agent/agent.service.js';
import { LikeService } from '../like/like.service.js';
import { NotificationService } from '../notification/notification.service.js';
import type { CaseResult } from '../wage-calculation/calculation.js';
import { WorkplaceService } from '../workplace/workplace.service.js';
import { CaseEventService } from './case-event.service.js';
import { ACTIVE_STATUSES, canChangeStatus, EDITABLE_STATUSES } from './case-status.js';
import { SUMMARY_FIELDS, toCaseSummary } from './case-summary.js';

@Injectable()
export class CaseService {
	constructor(
		@InjectModel('Case') private readonly caseModel: Model<Case>,
		@InjectModel('Consultation') private readonly consultationModel: Model<Consultation>,
		@InjectModel('Evidence') private readonly evidenceModel: Model<Evidence>,
		private readonly workplaceService: WorkplaceService,
		private readonly caseEventService: CaseEventService,
		private readonly agentService: AgentService,
		private readonly likeService: LikeService,
		private readonly notificationService: NotificationService,
	) {}

	public async createCase(memberId: Types.ObjectId, input: CaseInput): Promise<Case> {
		const workplace = await this.workplaceService.findMine(memberId, input.workplaceId);
		this.checkPeriod(workplace, input.casePeriodStart, input.casePeriodEnd, input.casePayments);
		const created = await this.caseModel.create(
			Object.assign({}, input, {
				memberId,
				workplaceId: workplace._id,
				caseRegion: workplace.workplaceRegion,
				caseIndustry: workplace.workplaceIndustry,
			}),
		);
		await this.recordStatus(memberId, created._id, null, CaseStatus.DRAFT);
		return created.toObject();
	}

	public async updateCase(memberId: Types.ObjectId, input: CaseUpdate): Promise<Case> {
		const { _id, ...fields } = input;
		const current = await this.findMine(memberId, _id);
		if (!EDITABLE_STATUSES.includes(current.caseStatus)) throw new ConflictException(Message.CASE_IS_FILED);

		const {
			casePeriodStart = current.casePeriodStart,
			casePeriodEnd = current.casePeriodEnd,
			casePayments = current.casePayments,
		} = fields;
		const workplace = await this.workplaceService.findMine(memberId, current.workplaceId);
		this.checkPeriod(workplace, casePeriodStart, casePeriodEnd, casePayments);
		return await this.save(current, {
			...fields,
			// The worker may have corrected the workplace since.
			caseRegion: workplace.workplaceRegion,
			caseIndustry: workplace.workplaceIndustry,
		});
	}

	public async getCaseEvents(memberId: Types.ObjectId, input: CaseEventsInquiry): Promise<CaseEvents> {
		const { _id } = await this.findMine(memberId, input.search.caseId);
		return await this.caseEventService.getCaseEvents(_id, input);
	}

	public async getMyCases(memberId: Types.ObjectId, input: MyCasesInquiry): Promise<Cases> {
		const { search } = input;
		const match: QueryFilter<Case> = { memberId, deletedAt: null };
		if (search.workplaceId) match.workplaceId = search.workplaceId;
		if (search.caseStatus) match.caseStatus = search.caseStatus;
		return await this.findPage(match, input);
	}

	/** The documents stay with the member, only their link to this case ends. */
	public async removeCase(memberId: Types.ObjectId, caseId: Types.ObjectId): Promise<Case> {
		const removed = await this.changeStatus(memberId, caseId, CaseStatus.DELETE, { deletedAt: new Date() });
		await this.evidenceModel.updateMany({ caseId }, { $set: { caseId: null } }).exec();
		return removed;
	}

	/** Only a mark: the worker files with the labour office personally, never this service. */
	public async markCaseFiled(memberId: Types.ObjectId, { _id, filedAt }: CaseFiledInput): Promise<Case> {
		if (filedAt > toKstDate(new Date())) throw new BadRequestException(Message.WRONG_FILED_DATE);
		return await this.changeStatus(memberId, _id, CaseStatus.FILED, { filedAt });
	}

	public async resolveCase(memberId: Types.ObjectId, input: CaseResolveInput): Promise<Case> {
		const { _id, caseSettledAmount } = input;
		return await this.changeStatus(memberId, _id, CaseStatus.RESOLVED, { caseSettledAmount, resolvedAt: new Date() });
	}

	public async closeCase(memberId: Types.ObjectId, caseId: Types.ObjectId): Promise<Case> {
		return await this.changeStatus(memberId, caseId, CaseStatus.CLOSED);
	}

	/** Someone else's case gives the same answer as an unknown id. */
	public async findMine(memberId: Types.ObjectId, caseId: Types.ObjectId | string): Promise<Case> {
		const found = await this.caseModel.findOne({ _id: caseId, memberId, deletedAt: null }).lean<Case>().exec();
		if (!found) throw new NotFoundException(Message.NO_DATA_FOUND);
		return found;
	}

	/** The workplace may have been corrected since the case was written, so the period is checked again. */
	public async findForCalculation(memberId: Types.ObjectId, caseId: Types.ObjectId) {
		const found = await this.findMine(memberId, caseId);
		if (!ACTIVE_STATUSES.includes(found.caseStatus)) throw new ConflictException(Message.WRONG_CASE_STATUS);
		const workplace = (await this.workplaceService.findMine(memberId, found.workplaceId)).toObject();
		this.checkPeriod(workplace, found.casePeriodStart, found.casePeriodEnd, found.casePayments);
		return { found, workplace };
	}

	/** Not a change by the member, so `__v` stays. An older calculation cannot replace a newer one. */
	public async saveResult(caseId: Types.ObjectId, caseCalcVersion: number, result: CaseResult): Promise<void> {
		await this.caseModel
			.updateOne({ _id: caseId, caseCalcVersion: { $lte: caseCalcVersion } }, { $set: { ...result, caseCalcVersion } })
			.exec();
	}

	/** From here on verified specialists see the anonymous summary, never the case itself. */
	public async submitCase(memberId: Types.ObjectId, caseId: Types.ObjectId): Promise<Case> {
		return await this.changeStatus(memberId, caseId, CaseStatus.SUBMITTED);
	}

	public async withdrawCase(memberId: Types.ObjectId, caseId: Types.ObjectId): Promise<Case> {
		const { caseStatus } = await this.findMine(memberId, caseId);
		// A consultation is ended by finishing it or by taking the consent back.
		if (caseStatus !== CaseStatus.SUBMITTED) throw new ConflictException(Message.WRONG_CASE_STATUS);
		return await this.changeStatus(memberId, caseId, CaseStatus.DRAFT);
	}

	/** CONSULTATION **/

	public async startConsultation(workerId: Types.ObjectId, caseId: Types.ObjectId, actorId: Types.ObjectId) {
		return await this.changeStatus(workerId, caseId, CaseStatus.MATCHED, {}, actorId);
	}

	/** A case that was filed or finished meanwhile stays as it is. */
	public async endConsultation(
		workerId: Types.ObjectId,
		caseId: Types.ObjectId,
		actorId: Types.ObjectId,
	): Promise<void> {
		const { caseStatus } = await this.findMine(workerId, caseId);
		if (caseStatus === CaseStatus.MATCHED) await this.changeStatus(workerId, caseId, CaseStatus.DRAFT, {}, actorId);
	}

	public async getOwnerId(caseId: Types.ObjectId): Promise<Types.ObjectId> {
		const found = await this.caseModel.findById(caseId).select('memberId').lean<Case>().exec();
		if (!found) throw new NotFoundException(Message.NO_DATA_FOUND);
		return found.memberId;
	}

	public async getSummaries(caseIds: Types.ObjectId[]): Promise<Map<string, CaseSummary>> {
		const found = await this.caseModel
			.find({ _id: { $in: caseIds } })
			.select(SUMMARY_FIELDS)
			.lean<Case[]>()
			.exec();
		return new Map(found.map((item) => [String(item._id), toCaseSummary(item)]));
	}

	/** AGENT **/

	public async getOpenCases(agentId: Types.ObjectId, input: OpenCasesInquiry): Promise<CaseSummaries> {
		await this.agentService.checkVerified(agentId);
		const { search } = input;
		const match: QueryFilter<Case> = { caseStatus: CaseStatus.SUBMITTED, deletedAt: null };
		if (search.caseRegion) match.caseRegion = search.caseRegion;
		if (search.caseIndustry) match.caseIndustry = search.caseIndustry;
		if (search.caseLanguage) match.caseLanguage = search.caseLanguage;
		if (search.caseType) match.caseTypes = search.caseType;
		if (search.isLiked) match._id = { $in: await this.likeService.getLikedIds(agentId, LikeGroup.CASE) };
		const { list, metaCounter } = await this.findPage(match, input, SUMMARY_FIELDS);
		return { list: await this.withLikes(agentId, list.map(toCaseSummary)), metaCounter };
	}

	public async getOpenCase(agentId: Types.ObjectId, caseId: Types.ObjectId | string): Promise<CaseSummary> {
		await this.agentService.checkVerified(agentId);
		const found = await this.caseModel
			.findOne({ _id: caseId, caseStatus: CaseStatus.SUBMITTED, deletedAt: null })
			.select(SUMMARY_FIELDS)
			.lean<Case>()
			.exec();
		if (!found) throw new NotFoundException(Message.NO_DATA_FOUND);
		return (await this.withLikes(agentId, [toCaseSummary(found)]))[0];
	}

	public async likeTargetCase(agentId: Types.ObjectId, caseId: Types.ObjectId): Promise<CaseSummary> {
		await this.getOpenCase(agentId, caseId);
		await this.likeService.toggleLike(agentId, LikeGroup.CASE, caseId);
		return await this.getOpenCase(agentId, caseId);
	}

	/** ADMIN **/

	/** Against misuse. The worker keeps every record and can start a new case. */
	public async closeCaseByAdmin(adminId: Types.ObjectId, caseId: Types.ObjectId): Promise<CaseSummary> {
		const found = await this.caseModel.findOne({ _id: caseId, deletedAt: null }).select('memberId').lean<Case>().exec();
		if (!found) throw new NotFoundException(Message.NO_DATA_FOUND);
		const closed = await this.changeStatus(found.memberId, caseId, CaseStatus.CLOSED, {}, adminId);
		await this.notificationService.send({
			recipientId: found.memberId,
			notificationType: NotificationType.CASE_STATUS,
			notificationGroup: NotificationGroup.CASE,
			notificationRefId: closed._id,
			detail: CaseStatus.CLOSED,
		});
		return toCaseSummary(closed);
	}

	public async getAllCasesByAdmin(input: AllCasesInquiry): Promise<CaseSummaries> {
		const { search } = input;
		const match: QueryFilter<Case> = { deletedAt: null };
		if (search.caseStatus) match.caseStatus = search.caseStatus;
		if (search.caseRegion) match.caseRegion = search.caseRegion;
		if (search.caseIndustry) match.caseIndustry = search.caseIndustry;
		const { list, metaCounter } = await this.findPage(match, input, SUMMARY_FIELDS);
		return { list: list.map(toCaseSummary), metaCounter };
	}

	private async findPage(
		match: QueryFilter<Case>,
		{ page, limit, direction = -1 }: PageInquiry,
		fields = '',
	): Promise<Cases> {
		const [list, total] = await Promise.all([
			this.caseModel
				.find(match)
				.select(fields)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Case[]>()
				.exec(),
			this.caseModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	private async changeStatus(
		memberId: Types.ObjectId,
		caseId: Types.ObjectId | string,
		caseStatus: CaseStatus,
		fields: Partial<Case> = {},
		actorId = memberId,
	): Promise<Case> {
		const current = await this.findMine(memberId, caseId);
		if (!canChangeStatus(current.caseStatus, caseStatus)) throw new ConflictException(Message.WRONG_CASE_STATUS);
		const saved = await this.save(current, { ...fields, caseStatus });
		await this.recordStatus(actorId, saved._id, current.caseStatus, caseStatus);
		await this.closeConsultations(saved);
		return saved;
	}

	/** Requests that make no sense any more, and at the end of the case the consultation itself. */
	private async closeConsultations({ _id: caseId, caseStatus }: Case): Promise<void> {
		const { REQUESTED, ACCEPTED, CANCELED, FINISHED } = ConsultationStatus;
		const end = async (match: QueryFilter<Consultation>, consultationStatus: ConsultationStatus) => {
			const endedAt = new Date();
			await this.consultationModel.updateMany({ ...match, caseId }, { $set: { consultationStatus, endedAt } }).exec();
		};
		if (caseStatus === CaseStatus.SUBMITTED || caseStatus === CaseStatus.MATCHED) return;
		if (caseStatus === CaseStatus.DRAFT) {
			// Not open any more: the offers end, but not what the worker has asked for.
			await end({ consultationStatus: REQUESTED, requestedBy: MemberType.AGENT }, CANCELED);
			return;
		}
		await end({ consultationStatus: REQUESTED }, CANCELED);
		if (caseStatus !== CaseStatus.FILED) await end({ consultationStatus: ACCEPTED }, FINISHED);
	}

	private async withLikes(agentId: Types.ObjectId, cases: CaseSummary[]): Promise<CaseSummary[]> {
		const ids = cases.map(({ _id }) => _id);
		const liked = await this.likeService.findLiked(agentId, LikeGroup.CASE, ids);
		return cases.map((item) => Object.assign(item, { meLiked: liked.has(String(item._id)) }));
	}

	private async recordStatus(
		actorId: Types.ObjectId,
		caseId: Types.ObjectId,
		fromStatus: CaseStatus | null,
		toStatus: CaseStatus,
	): Promise<void> {
		const eventType = CaseEventType.STATUS_CHANGED;
		await this.caseEventService.record({ caseId, actorId, eventType, fromStatus, toStatus });
	}

	/** Every change goes through here. It fails when the case was changed after it was read. */
	private async save({ _id, __v }: Case, fields: Partial<Case>): Promise<Case> {
		const saved = await this.caseModel
			.findOneAndUpdate({ _id, __v, deletedAt: null }, { $set: fields, $inc: { __v: 1 } }, { returnDocument: 'after' })
			.lean<Case>()
			.exec();
		if (!saved) throw new ConflictException(Message.CHANGED_MEANWHILE);
		return saved;
	}

	/** Pay is compared month by month, so a part of a month would always show a difference. */
	private checkPeriod(
		{ startedAt, endedAt }: Pick<Workplace, 'startedAt' | 'endedAt'>,
		start: DateString,
		end: DateString,
		payments: CasePayment[] = [],
	): void {
		const employment = { from: startedAt, to: endedAt };
		const isValid =
			start <= end &&
			end <= toKstDate(new Date()) &&
			isWithin(start, employment) &&
			isWithin(end, employment) &&
			(start === startedAt || start.endsWith('-01')) &&
			(end === endedAt || addDays(end, 1).endsWith('-01'));
		if (!isValid) throw new BadRequestException(Message.WRONG_CASE_PERIOD);

		const months = { from: start.slice(0, 7), to: end.slice(0, 7) };
		if (!payments.every(({ month }) => isWithin(month, months))) {
			throw new BadRequestException(Message.WRONG_PAYMENT_MONTH);
		}
	}
}
