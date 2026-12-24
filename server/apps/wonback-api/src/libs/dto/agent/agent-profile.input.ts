import { Field, InputType, Int, PartialType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
	ArrayNotEmpty,
	ArrayUnique,
	IsBoolean,
	IsEnum,
	IsIn,
	IsInt,
	IsMongoId,
	IsOptional,
	Length,
	Matches,
	MaxLength,
	Min,
	ValidateNested,
} from 'class-validator';
import { NOT_BLANK } from '../../config.js';
import { AgentStatus, AgentType } from '../../enums/agent.enum.js';
import { CaseType } from '../../enums/case.enum.js';
import { Language, Region } from '../../enums/common.enum.js';
import { IfSent } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';

@InputType()
export class AgentProfileInput {
	@IfSent()
	@IsEnum(AgentType)
	@Field(() => AgentType)
	agentType: AgentType;

	@IfSent()
	@Length(1, 50)
	@Matches(NOT_BLANK)
	@Field(() => String, { description: 'Shown to members' })
	agentName: string;

	@IfSent()
	@Length(1, 100)
	@Matches(NOT_BLANK)
	@Field(() => String)
	agentOrganization: string;

	@IfSent()
	@Length(1, 50)
	@Matches(NOT_BLANK)
	@Field(() => String, { description: 'Licence number, or the registration number of a support centre' })
	agentLicenseNo: string;

	@IfSent()
	@ArrayNotEmpty()
	@ArrayUnique()
	@IsEnum(Language, { each: true })
	@Field(() => [Language])
	agentLanguages: Language[];

	@IfSent()
	@ArrayNotEmpty()
	@ArrayUnique()
	@IsEnum(Region, { each: true })
	@Field(() => [Region])
	agentRegions: Region[];

	@IfSent()
	@ArrayNotEmpty()
	@ArrayUnique()
	@IsEnum(CaseType, { each: true })
	@Field(() => [CaseType])
	agentCaseTypes: CaseType[];

	@IfSent()
	@Length(1, 1000)
	@Matches(NOT_BLANK)
	@Field(() => String)
	agentIntro: string;
}

@InputType({ description: 'A change of the type, name, organization or licence number is verified again' })
export class AgentProfileUpdate extends PartialType(AgentProfileInput, InputType) {}

@InputType()
export class AgentVerifyInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsIn([AgentStatus.VERIFIED, AgentStatus.REJECTED, AgentStatus.SUSPENDED])
	@Field(() => AgentStatus)
	agentStatus: AgentStatus;

	@IsInt()
	@Min(0)
	@Field(() => Int, { description: 'Version of the profile that the admin has seen' })
	agentVersion: number;

	@IsOptional()
	@MaxLength(300)
	@Field(() => String, { nullable: true, description: 'Required unless VERIFIED. The specialist can read it' })
	agentStatusReason?: string | null;
}

@InputType()
export class AgentsSearch {
	@IfSent()
	@IsEnum(AgentType)
	@Field(() => AgentType, { nullable: true })
	agentType?: AgentType;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	agentLanguage?: Language;

	@IfSent()
	@IsEnum(Region)
	@Field(() => Region, { nullable: true })
	agentRegion?: Region;

	@IfSent()
	@IsEnum(CaseType)
	@Field(() => CaseType, { nullable: true })
	agentCaseType?: CaseType;

	@IfSent()
	@MaxLength(50)
	@Field(() => String, { nullable: true, description: 'Part of the name or the organization' })
	text?: string;

	@IfSent()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true, description: 'Only the specialists that the member has saved' })
	isLiked?: boolean;
}

@InputType()
export class AgentsInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => AgentsSearch)
	@Field(() => AgentsSearch)
	search: AgentsSearch;
}

@InputType()
export class AllAgentsSearch {
	@IfSent()
	@IsEnum(AgentStatus)
	@Field(() => AgentStatus, { nullable: true })
	agentStatus?: AgentStatus;
}

@InputType()
export class AllAgentsInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => AllAgentsSearch)
	@Field(() => AllAgentsSearch)
	search: AllAgentsSearch;
}
