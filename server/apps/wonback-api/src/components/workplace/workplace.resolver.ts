import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { OrdinaryInquiry } from '../../libs/dto/common/pagination.js';
import { Workplace, Workplaces } from '../../libs/dto/workplace/workplace.js';
import { WorkplaceInput, WorkplaceUpdate } from '../../libs/dto/workplace/workplace.input.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WorkplaceService } from './workplace.service.js';

@Resolver()
export class WorkplaceResolver {
	constructor(private readonly workplaceService: WorkplaceService) {}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Workplace)
	public async createWorkplace(
		@Args('input') input: WorkplaceInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Workplace> {
		return await this.workplaceService.createWorkplace(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Workplace)
	public async updateWorkplace(
		@Args('input') input: WorkplaceUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Workplace> {
		return await this.workplaceService.updateWorkplace(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Workplace)
	public async removeWorkplace(
		@Args('workplaceId', { type: () => String }, ParseObjectIdPipe) workplaceId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Workplace> {
		return await this.workplaceService.removeWorkplace(memberId, workplaceId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Query(() => Workplaces)
	public async getMyWorkplaces(
		@Args('input') input: OrdinaryInquiry,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Workplaces> {
		return await this.workplaceService.getMyWorkplaces(memberId, input);
	}
}
