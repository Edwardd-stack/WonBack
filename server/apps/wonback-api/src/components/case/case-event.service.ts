import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { CaseEvent, CaseEvents, CaseEventsInquiry } from '../../libs/dto/case/case-event.js';
import { VIEW_EVENT_MINUTES } from '../../libs/config.js';
import { CaseEventType } from '../../libs/enums/case.enum.js';

type NewEvent = Pick<CaseEvent, 'caseId' | 'actorId' | 'eventType'> &
	Partial<Pick<CaseEvent, 'fromStatus' | 'toStatus' | 'eventRefId'>>;

/** The history of cases: it only adds and reads. */
@Injectable()
export class CaseEventService {
	constructor(@InjectModel('CaseEvent') private readonly caseEventModel: Model<CaseEvent>) {}

	public async record(event: NewEvent): Promise<void> {
		await this.caseEventModel.create(event);
	}

	/** Reloading a page is not another view: one line per person and document within a short time. */
	public async recordView(
		eventType: CaseEventType.CASE_VIEWED | CaseEventType.EVIDENCE_VIEWED,
		caseId: Types.ObjectId,
		actorId: Types.ObjectId,
		eventRefId: Types.ObjectId | null = null,
	): Promise<void> {
		const since = new Date(Date.now() - VIEW_EVENT_MINUTES * 60_000);
		const view = { caseId, actorId, eventType, eventRefId };
		if (await this.caseEventModel.exists({ ...view, createdAt: { $gt: since } })) return;
		await this.record(view);
	}

	/** The caller checks first that the member may see this case. */
	public async getCaseEvents(caseId: Types.ObjectId, input: CaseEventsInquiry): Promise<CaseEvents> {
		const { page, limit, direction = -1, search } = input;
		const match: QueryFilter<CaseEvent> = { caseId };
		if (search.eventType) match.eventType = search.eventType;
		const [list, total] = await Promise.all([
			this.caseEventModel
				.find(match)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<CaseEvent[]>()
				.exec(),
			this.caseEventModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}
}
