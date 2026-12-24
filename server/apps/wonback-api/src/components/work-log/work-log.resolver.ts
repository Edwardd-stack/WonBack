import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { WorkLog, WorkLogs, WorkLogSummary } from '../../libs/dto/work-log/work-log.js';
import {
	WorkLogInput,
	WorkLogsInquiry,
	WorkLogSummaryInput,
	WorkLogUpdate,
} from '../../libs/dto/work-log/work-log.input.js';
import type { Member } from '../../libs/dto/member/member.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WorkLogService } from './work-log.service.js';

@Resolver()
export class WorkLogResolver {
	constructor(private readonly workLogService: WorkLogService) {}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => WorkLog, { description: 'Starts a shift now. The time is set by the server' })
	public async clockIn(
		@Args('workplaceId', { type: () => String }, ParseObjectIdPipe) workplaceId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WorkLog> {
		return await this.workLogService.clockIn(memberId, workplaceId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => WorkLog, { description: 'Ends the open shift now. The time is set by the server' })
	public async clockOut(
		@Args('workLogId', { type: () => String }, ParseObjectIdPipe) workLogId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WorkLog> {
		return await this.workLogService.clockOut(memberId, workLogId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => WorkLog, { description: 'Opens the shift again, only within 5 minutes after clocking out' })
	public async undoClockOut(
		@Args('workLogId', { type: () => String }, ParseObjectIdPipe) workLogId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WorkLog> {
		return await this.workLogService.undoClockOut(memberId, workLogId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => WorkLog, { description: 'Records a past day by hand' })
	public async createWorkLog(
		@Args('input') input: WorkLogInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WorkLog> {
		return await this.workLogService.createWorkLog(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => WorkLog, { description: 'Corrects a record. The old values stay in workHistory' })
	public async updateWorkLog(
		@Args('input') input: WorkLogUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WorkLog> {
		return await this.workLogService.updateWorkLog(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => WorkLog)
	public async removeWorkLog(
		@Args('workLogId', { type: () => String }, ParseObjectIdPipe) workLogId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WorkLog> {
		return await this.workLogService.removeWorkLog(memberId, workLogId);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => WorkLogs)
	public async getWorkLogs(@Args('input') input: WorkLogsInquiry, @AuthMember() viewer: Member): Promise<WorkLogs> {
		return await this.workLogService.getWorkLogs(viewer, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Query(() => WorkLogSummary)
	public async getWorkLogSummary(
		@Args('input') input: WorkLogSummaryInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WorkLogSummary> {
		return await this.workLogService.getWorkLogSummary(memberId, input);
	}
}
