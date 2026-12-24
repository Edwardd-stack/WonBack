import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { ID_NUMBER_PATTERN } from '../../libs/config.js';
import { BoardArticle, BoardArticles } from '../../libs/dto/board-article/board-article.js';
import {
	AllBoardArticlesInquiry,
	BoardArticleInput,
	BoardArticlesInquiry,
	BoardArticleStatusInput,
	BoardArticleUpdate,
} from '../../libs/dto/board-article/board-article.input.js';
import type { Member } from '../../libs/dto/member/member.js';
import { BoardArticleCategory, BoardArticleStatus } from '../../libs/enums/board-article.enum.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { NotificationGroup, NotificationType } from '../../libs/enums/notification.enum.js';
import { containsText } from '../../libs/mongo.js';
import { LikeService } from '../like/like.service.js';
import { NotificationService } from '../notification/notification.service.js';
import { WriterService } from './writer.service.js';

const { ACTIVE, DELETE } = BoardArticleStatus;
/** Written by the service itself. */
const OFFICIAL = [BoardArticleCategory.GUIDE, BoardArticleCategory.NEWS];

export type Reader = Pick<Member, '_id' | 'memberType'> | null;

/** Everybody can read these texts, so an ID number must not get in. */
export const checkPublicText = (...texts: (string | undefined)[]): void => {
	if (texts.some((text) => text && ID_NUMBER_PATTERN.test(text))) {
		throw new BadRequestException(Message.HIDE_ID_NUMBER);
	}
};

@Injectable()
export class BoardArticleService {
	constructor(
		@InjectModel('BoardArticle') private readonly articleModel: Model<BoardArticle>,
		private readonly writerService: WriterService,
		private readonly likeService: LikeService,
		private readonly notificationService: NotificationService,
	) {}

	public async getBoardArticles(readerId: Types.ObjectId | null, input: BoardArticlesInquiry): Promise<BoardArticles> {
		const { articleCategory, articleLanguage, text, isMine } = input.search;
		const match: QueryFilter<BoardArticle> = { articleStatus: ACTIVE };
		if (articleCategory) match.articleCategory = articleCategory;
		if (articleLanguage) match.articleLanguage = articleLanguage;
		if (isMine) {
			// A guest has written nothing.
			match.memberId = { $in: readerId ? [readerId] : [] };
			match.articleStatus = { $ne: DELETE };
		}
		if (text) match.$or = [{ articleTitle: containsText(text) }, { articleContent: containsText(text) }];
		return await this.find(readerId, match, input);
	}

	public async getBoardArticle(reader: Reader, articleId: Types.ObjectId): Promise<BoardArticle> {
		const article = await this.findVisible(reader, articleId);
		return (await this.complete(reader?._id ?? null, [article]))[0];
	}

	public async createBoardArticle(member: Member, input: BoardArticleInput): Promise<BoardArticle> {
		this.checkCategory(member.memberType, input.articleCategory);
		checkPublicText(input.articleTitle, input.articleContent);
		const created = await this.articleModel.create(Object.assign({}, input, { memberId: member._id }));
		return (await this.complete(member._id, [created.toObject()]))[0];
	}

	public async updateBoardArticle(member: Member, { _id, ...fields }: BoardArticleUpdate): Promise<BoardArticle> {
		this.checkCategory(member.memberType, fields.articleCategory);
		checkPublicText(fields.articleTitle, fields.articleContent);
		return await this.save(member._id, { _id, memberId: member._id }, fields);
	}

	public async removeBoardArticle(memberId: Types.ObjectId, _id: Types.ObjectId): Promise<BoardArticle> {
		return await this.save(memberId, { _id, memberId }, { articleStatus: DELETE });
	}

	public async likeTargetBoardArticle(member: Member, articleId: Types.ObjectId): Promise<BoardArticle> {
		const article = await this.findVisible(member, articleId);
		const change = await this.likeService.toggleLike(member._id, LikeGroup.ARTICLE, articleId);
		if (change) await this.articleModel.updateOne({ _id: articleId }, { $inc: { articleLikes: change } }).exec();
		if (change > 0 && !article.memberId.equals(member._id)) {
			await this.notificationService.send({
				recipientId: article.memberId,
				notificationType: NotificationType.LIKE,
				notificationGroup: NotificationGroup.ARTICLE,
				notificationRefId: articleId,
				// One line for each reader, however often they change their mind.
				detail: String(member._id),
			});
		}
		return await this.getBoardArticle(member, articleId);
	}

	/** A hidden article is shown to its writer and to admins only. */
	public async findVisible(reader: Reader, articleId: Types.ObjectId | string): Promise<BoardArticle> {
		const article = await this.articleModel
			.findOne({ _id: articleId, articleStatus: { $ne: DELETE } })
			.lean<BoardArticle>()
			.exec();
		const isOpen =
			article?.articleStatus === ACTIVE ||
			reader?.memberType === MemberType.ADMIN ||
			(reader && article?.memberId.equals(reader._id));
		if (!article || !isOpen) throw new NotFoundException(Message.NO_DATA_FOUND);
		return article;
	}

	public async countComments(articleId: Types.ObjectId, change: 1 | -1): Promise<void> {
		await this.articleModel
			.updateOne({ _id: articleId }, { $inc: { articleComments: change } }, { timestamps: false })
			.exec();
	}

	/** ADMIN **/

	public async getAllBoardArticlesByAdmin(
		adminId: Types.ObjectId,
		input: AllBoardArticlesInquiry,
	): Promise<BoardArticles> {
		const { articleStatus, articleCategory } = input.search;
		const match: QueryFilter<BoardArticle> = { articleStatus: articleStatus ?? { $ne: DELETE } };
		if (articleCategory) match.articleCategory = articleCategory;
		return await this.find(adminId, match, input);
	}

	public async updateBoardArticleByAdmin(
		adminId: Types.ObjectId,
		{ _id, articleStatus }: BoardArticleStatusInput,
	): Promise<BoardArticle> {
		return await this.save(adminId, { _id }, { articleStatus });
	}

	private checkCategory(memberType: MemberType, category?: BoardArticleCategory): void {
		if (memberType !== MemberType.ADMIN && category && OFFICIAL.includes(category)) {
			throw new ForbiddenException(Message.NOT_ALLOWED_REQUEST);
		}
	}

	private async save(
		readerId: Types.ObjectId,
		filter: QueryFilter<BoardArticle>,
		fields: Partial<BoardArticle>,
	): Promise<BoardArticle> {
		const saved = await this.articleModel
			.findOneAndUpdate({ ...filter, articleStatus: { $ne: DELETE } }, { $set: fields }, { returnDocument: 'after' })
			.lean<BoardArticle>()
			.exec();
		if (!saved) throw new NotFoundException(Message.NO_DATA_FOUND);
		return (await this.complete(readerId, [saved]))[0];
	}

	private async find(
		readerId: Types.ObjectId | null,
		match: QueryFilter<BoardArticle>,
		{ page, limit, sort = 'createdAt', direction = Direction.DESC }: Omit<BoardArticlesInquiry, 'search'>,
	): Promise<BoardArticles> {
		const [found, total] = await Promise.all([
			this.articleModel
				.find(match)
				.sort({ [sort]: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<BoardArticle[]>()
				.exec(),
			this.articleModel.countDocuments(match).exec(),
		]);
		return { list: await this.complete(readerId, found), metaCounter: [{ total }] };
	}

	private async complete(readerId: Types.ObjectId | null, articles: BoardArticle[]): Promise<BoardArticle[]> {
		const ids = articles.map(({ _id }) => _id);
		const [written, liked] = await Promise.all([
			this.writerService.withWriters(readerId, articles),
			this.likeService.findLiked(readerId, LikeGroup.ARTICLE, ids),
		]);
		return written.map((article) => Object.assign(article, { meLiked: liked.has(String(article._id)) }));
	}
}
