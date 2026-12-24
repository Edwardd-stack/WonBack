import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { WorkLog } from '../../libs/dto/work-log/work-log.js';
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
}
