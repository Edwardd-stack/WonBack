import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { AgentStatus, AgentType } from '../../enums/agent.enum.js';
import { CaseType } from '../../enums/case.enum.js';
import { Language, Region } from '../../enums/common.enum.js';
import { TotalCounter } from '../common/pagination.js';

@ObjectType({ description: 'A specialist. Visible to others only while VERIFIED' })
export class AgentProfile {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => String)
	memberId: Types.ObjectId;

	@Field(() => AgentStatus)
	agentStatus: AgentStatus;

	@Field(() => String, { nullable: true, description: 'Why it was not verified. For the specialist and admins only' })
	agentStatusReason: string | null;

	@Field(() => AgentType)
	agentType: AgentType;

	@Field(() => String)
	agentName: string;

	@Field(() => String)
	agentOrganization: string;

	@Field(() => String, { nullable: true, description: 'For the specialist and admins only' })
	agentLicenseNo: string | null;

	@Field(() => [Language])
	agentLanguages: Language[];

	@Field(() => [Region])
	agentRegions: Region[];

	@Field(() => [CaseType])
	agentCaseTypes: CaseType[];

	@Field(() => String)
	agentIntro: string;

	@Field(() => Int)
	agentLikes: number;

	/** Order of the search, set once a day by the batch server. */
	agentRank: number;

	@Field(() => Boolean, { nullable: true, description: 'Saved by the member who asks' })
	meLiked?: boolean;

	@Field(() => Date, { nullable: true })
	verifiedAt: Date | null;

	/** Raised by every change, so an admin verifies exactly the profile that was on the screen. */
	@Field(() => Int)
	agentVersion: number;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}

@ObjectType()
export class AgentProfiles {
	@Field(() => [AgentProfile])
	list: AgentProfile[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
