import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { Notice, Notices } from '../../libs/dto/notice/notice.js';
import { NoticeInput, NoticesInquiry, NoticeUpdate } from '../../libs/dto/notice/notice.input.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { NoticeService } from './notice.service.js';

@Resolver()
export class NoticeResolver {
	constructor(private readonly noticeService: NoticeService) {}

	@UseGuards(WithoutGuard)
	@Query(() => Notices, { description: 'Open to everyone. Admins also see notices on HOLD' })
	public async getNotices(
		@Args('input') input: NoticesInquiry,
		@AuthMember('memberType') memberType: MemberType | null,
	): Promise<Notices> {
		return await this.noticeService.getNotices(memberType, input);
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => Notice)
	public async createNoticeByAdmin(
		@Args('input') input: NoticeInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Notice> {
		return await this.noticeService.createNoticeByAdmin(memberId, input);
	}

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => Notice)
	public async updateNoticeByAdmin(@Args('input') input: NoticeUpdate): Promise<Notice> {
		return await this.noticeService.updateNoticeByAdmin(input);
	}

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => Notice)
	public async removeNoticeByAdmin(
		@Args('noticeId', { type: () => String }, ParseObjectIdPipe) noticeId: Types.ObjectId,
	): Promise<Notice> {
		return await this.noticeService.removeNoticeByAdmin(noticeId);
	}
}
