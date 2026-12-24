import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { Comment, Comments } from '../../libs/dto/comment/comment.js';
import { CommentInput, CommentsInquiry, CommentUpdate } from '../../libs/dto/comment/comment.input.js';
import { Member } from '../../libs/dto/member/member.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { CommentService } from './comment.service.js';

@Resolver()
export class CommentResolver {
	constructor(private readonly commentService: CommentService) {}

	@UseGuards(WithoutGuard)
	@Query(() => Comments)
	public async getComments(
		@Args('input') input: CommentsInquiry,
		@AuthMember() member: Member | null,
	): Promise<Comments> {
		return await this.commentService.getComments(member, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Comment)
	public async createComment(@Args('input') input: CommentInput, @AuthMember() member: Member): Promise<Comment> {
		return await this.commentService.createComment(member, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Comment)
	public async updateComment(
		@Args('input') input: CommentUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Comment> {
		return await this.commentService.updateComment(memberId, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Comment)
	public async removeComment(
		@Args('commentId', { type: () => String }, ParseObjectIdPipe) commentId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Comment> {
		return await this.commentService.removeComment(memberId, commentId);
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => Comment)
	public async removeCommentByAdmin(
		@Args('commentId', { type: () => String }, ParseObjectIdPipe) commentId: Types.ObjectId,
		@AuthMember('_id') adminId: Types.ObjectId,
	): Promise<Comment> {
		return await this.commentService.removeCommentByAdmin(adminId, commentId);
	}
}
