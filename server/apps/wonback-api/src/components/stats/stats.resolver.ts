import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { DashboardStats, PublicStats } from '../../libs/dto/stats/stats.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { StatsService } from './stats.service.js';

@Resolver()
export class StatsResolver {
	constructor(private readonly statsService: StatsService) {}

	@UseGuards(WithoutGuard)
	@Query(() => PublicStats, { description: 'Rounded numbers of workers. Small groups are left out' })
	public async getPublicStats(): Promise<PublicStats> {
		return await this.statsService.getPublicStats();
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Query(() => DashboardStats)
	public async getDashboardStatsByAdmin(): Promise<DashboardStats> {
		return await this.statsService.getDashboardStatsByAdmin();
	}
}
