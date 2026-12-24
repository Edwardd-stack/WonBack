import { Field, Int, ObjectType } from '@nestjs/graphql';
import { CaseType } from '../../enums/case.enum.js';
import { Region } from '../../enums/common.enum.js';
import { Industry } from '../../enums/workplace.enum.js';

const ROUNDED = { description: 'Rounded down to a multiple of `minimum`' };

@ObjectType()
export class CaseTypeCount {
	@Field(() => CaseType)
	key: CaseType;

	@Field(() => Int, ROUNDED)
	workers: number;
}

@ObjectType()
export class RegionCount {
	@Field(() => Region)
	key: Region;

	@Field(() => Int, ROUNDED)
	workers: number;
}

@ObjectType()
export class IndustryCount {
	@Field(() => Industry)
	key: Industry;

	@Field(() => Int, ROUNDED)
	workers: number;
}

@ObjectType()
export class PublicStats {
	@Field(() => Int, { description: 'Groups with fewer workers are left out' })
	minimum: number;

	@Field(() => [CaseTypeCount])
	byCaseType: CaseTypeCount[];

	@Field(() => [RegionCount])
	byRegion: RegionCount[];

	@Field(() => [IndustryCount])
	byIndustry: IndustryCount[];
}

@ObjectType()
export class DashboardStats {
	@Field(() => Int)
	members: number;

	@Field(() => Int, { description: 'In the last 30 days' })
	newMembers: number;

	@Field(() => Int, { description: 'Specialists who wait for the check' })
	waitingAgents: number;

	@Field(() => Int)
	openCases: number;

	@Field(() => Int)
	activeConsultations: number;

	@Field(() => Int)
	articles: number;

	@Field(() => Int, { description: 'In the last 24 hours' })
	aiRequests: number;
}
