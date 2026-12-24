import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { Case } from '../../libs/dto/case/case.js';
import type { Consultation } from '../../libs/dto/consultation/consultation.js';
import type { Member } from '../../libs/dto/member/member.js';
import { CaseEventType } from '../../libs/enums/case.enum.js';
import { Message } from '../../libs/enums/common.enum.js';
import { type ConsentScope, ConsultationStatus } from '../../libs/enums/consultation.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AgentService } from '../agent/agent.service.js';
import { CaseEventService } from './case-event.service.js';
import { CaseService } from './case.service.js';

export type Viewer = Pick<Member, '_id' | 'memberType'>;

/** The specialist that a signed link was made for. */
export const agentOf = (id: unknown): Viewer => ({
	_id: new Types.ObjectId(String(id)),
	memberType: MemberType.AGENT,
});

/**
 * The only place that decides who may read a case and what belongs to it. A specialist needs, at the moment of
 * every request: an accepted consultation, a consent that covers this kind of data, and a verified profile.
 * Nothing is remembered between requests, so the access ends together with the consent.
 */
@Injectable()
export class CaseAccessService {
	constructor(
		@InjectModel('Consultation') private readonly consultationModel: Model<Consultation>,
		private readonly caseService: CaseService,
		private readonly caseEventService: CaseEventService,
		private readonly agentService: AgentService,
	) {}

	/** Without permission the answer is the same as for an unknown id. */
	public async findFor(viewer: Viewer, caseId: Types.ObjectId | string, scope: ConsentScope): Promise<Case> {
		if (viewer.memberType === MemberType.USER) return await this.caseService.findMine(viewer._id, caseId);
		if (viewer.memberType !== MemberType.AGENT) throw new NotFoundException(Message.NO_DATA_FOUND);

		const consultation = await this.consultationModel
			.findOne({
				caseId,
				agentId: viewer._id,
				consultationStatus: ConsultationStatus.ACCEPTED,
				consentRevokedAt: null,
				consentScopes: scope,
			})
			.lean<Consultation>()
			.exec();
		if (!consultation) throw new NotFoundException(Message.NO_DATA_FOUND);
		await this.agentService.findVerified(viewer._id);
		const found = await this.caseService.findMine(consultation.workerId, caseId);
		// The worker can see in the history that the case was opened.
		await this.caseEventService.recordView(CaseEventType.CASE_VIEWED, found._id, viewer._id);
		return found;
	}
}
