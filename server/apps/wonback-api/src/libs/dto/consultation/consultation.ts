import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { AgentType } from '../../enums/agent.enum.js';
import { ConsentScope, ConsultationStatus } from '../../enums/consultation.enum.js';
import { MemberType } from '../../enums/member.enum.js';
import { CaseSummary } from '../case/case.js';
import { TotalCounter } from '../common/pagination.js';

@ObjectType({ description: 'One worker and one specialist about one case. Seen by these two only' })
export class Consultation {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => String)
	caseId: Types.ObjectId;

	workerId: Types.ObjectId;

	@Field(() => String)
	agentId: Types.ObjectId;

	@Field(() => MemberType, { description: 'USER: the worker asked. AGENT: the specialist offered help' })
	requestedBy: MemberType;

	@Field(() => ConsultationStatus)
	consultationStatus: ConsultationStatus;

	@Field(() => [ConsentScope], { description: 'What the worker shares. Used only while ACCEPTED' })
	consentScopes: ConsentScope[];

	@Field(() => Date, { nullable: true })
	consentGivenAt: Date | null;

	@Field(() => Date, { nullable: true })
	consentRevokedAt: Date | null;

	@Field(() => String, { description: 'The first words of the one who asked' })
	consultationMessage: string;

	@Field(() => Date, { nullable: true })
	acceptedAt: Date | null;

	@Field(() => Date, { nullable: true })
	endedAt: Date | null;

	@Field(() => Date)
	createdAt: Date;

	updatedAt: Date;

	/** Added for the reader **/

	@Field(() => CaseSummary, { nullable: true })
	caseSummary?: CaseSummary | null;

	@Field(() => String, { nullable: true, description: 'Hidden from the specialist until the consultation is accepted' })
	workerNick?: string | null;

	@Field(() => String)
	agentName?: string;

	@Field(() => AgentType, { nullable: true })
	agentType?: AgentType | null;

	@Field(() => Int, { description: 'Messages that the reader has not read' })
	unreadMessages?: number;
}

@ObjectType()
export class Consultations {
	@Field(() => [Consultation])
	list: Consultation[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
