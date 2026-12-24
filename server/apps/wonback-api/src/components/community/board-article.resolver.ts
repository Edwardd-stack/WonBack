import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { BoardArticle, BoardArticles } from '../../libs/dto/board-article/board-article.js';
import {
	AllBoardArticlesInquiry,
	BoardArticleInput,
	BoardArticlesInquiry,
	BoardArticleStatusInput,
	BoardArticleUpdate,
} from '../../libs/dto/board-article/board-article.input.js';
import { Member } from '../../libs/dto/member/member.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { BoardArticleService } from './board-article.service.js';

@Resolver()
export class BoardArticleResolver {
	constructor(private readonly articleService: BoardArticleService) {}

	@UseGuards(WithoutGuard)
	@Query(() => BoardArticles)
	public async getBoardArticles(
		@Args('input') input: BoardArticlesInquiry,
		@AuthMember('_id') memberId: Types.ObjectId | null,
	): Promise<BoardArticles> {
		return await this.articleService.getBoardArticles(memberId, input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => BoardArticle)
	public async getBoardArticle(
		@Args('articleId', { type: () => String }, ParseObjectIdPipe) articleId: Types.ObjectId,
		@AuthMember() member: Member | null,
	): Promise<BoardArticle> {
		return await this.articleService.getBoardArticle(member, articleId);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => BoardArticle)
	public async createBoardArticle(
		@Args('input') input: BoardArticleInput,
		@AuthMember() member: Member,
	): Promise<BoardArticle> {
		return await this.articleService.createBoardArticle(member, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => BoardArticle)
	public async updateBoardArticle(
		@Args('input') input: BoardArticleUpdate,
		@AuthMember() member: Member,
	): Promise<BoardArticle> {
		return await this.articleService.updateBoardArticle(member, input);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => BoardArticle)
	public async removeBoardArticle(
		@Args('articleId', { type: () => String }, ParseObjectIdPipe) articleId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<BoardArticle> {
		return await this.articleService.removeBoardArticle(memberId, articleId);
	}

	@UseGuards(AuthGuard)
	@Mutation(() => BoardArticle, { description: 'Likes an article, or takes it back' })
	public async likeTargetBoardArticle(
		@Args('articleId', { type: () => String }, ParseObjectIdPipe) articleId: Types.ObjectId,
		@AuthMember() member: Member,
	): Promise<BoardArticle> {
		return await this.articleService.likeTargetBoardArticle(member, articleId);
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Query(() => BoardArticles, { description: 'Also the hidden ones' })
	public async getAllBoardArticlesByAdmin(
		@Args('input') input: AllBoardArticlesInquiry,
		@AuthMember('_id') adminId: Types.ObjectId,
	): Promise<BoardArticles> {
		return await this.articleService.getAllBoardArticlesByAdmin(adminId, input);
	}

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => BoardArticle, { description: 'Hides an article or shows it again. The text belongs to its writer' })
	public async updateBoardArticleByAdmin(
		@Args('input') input: BoardArticleStatusInput,
		@AuthMember('_id') adminId: Types.ObjectId,
	): Promise<BoardArticle> {
		return await this.articleService.updateBoardArticleByAdmin(adminId, input);
	}
}
