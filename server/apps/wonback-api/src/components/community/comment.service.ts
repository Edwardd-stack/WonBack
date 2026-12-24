import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { Comment, Comments } from '../../libs/dto/comment/comment.js';
import { CommentInput, CommentsInquiry, CommentUpdate } from '../../libs/dto/comment/comment.input.js';
import type { Member } from '../../libs/dto/member/member.js';
import { CommentStatus } from '../../libs/enums/comment.enum.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { NotificationGroup, NotificationType } from '../../libs/enums/notification.enum.js';
import { NotificationService } from '../notification/notification.service.js';
import { BoardArticleService, checkPublicText, type Reader } from './board-article.service.js';
import { WriterService } from './writer.service.js';

const { ACTIVE, DELETE } = CommentStatus;

@Injectable()
export class CommentService {
	constructor(
		@InjectModel('Comment') private readonly commentModel: Model<Comment>,
		private readonly articleService: BoardArticleService,
		private readonly writerService: WriterService,
		private readonly notificationService: NotificationService,
	) {}

	/** The oldest first, as a conversation is read. */
	public async getComments(reader: Reader, input: CommentsInquiry): Promise<Comments> {
		const { page, limit, direction = Direction.ASC, search } = input;
		const { _id: articleId } = await this.articleService.findVisible(reader, search.articleId);
		const match = { articleId, commentStatus: ACTIVE };
		const [found, total] = await Promise.all([
			this.commentModel
				.find(match)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Comment[]>()
				.exec(),
			this.commentModel.countDocuments(match).exec(),
		]);
		return { list: await this.writerService.withWriters(reader?._id ?? null, found), metaCounter: [{ total }] };
	}

	public async createComment(member: Member, { articleId, commentContent }: CommentInput): Promise<Comment> {
		checkPublicText(commentContent);
		const article = await this.articleService.findVisible(member, articleId);
		const created = await this.commentModel.create({ memberId: member._id, articleId: article._id, commentContent });
		await this.articleService.countComments(article._id, 1);
		if (!article.memberId.equals(member._id)) {
			await this.notificationService.send({
				recipientId: article.memberId,
				notificationType: NotificationType.COMMENT,
				notificationGroup: NotificationGroup.ARTICLE,
				notificationRefId: article._id,
				detail: String(created._id),
			});
		}
		return (await this.writerService.withWriters(member._id, [created.toObject()]))[0];
	}

	public async updateComment(memberId: Types.ObjectId, { _id, commentContent }: CommentUpdate): Promise<Comment> {
		checkPublicText(commentContent);
		return await this.save(memberId, { _id, memberId }, { commentContent });
	}

	public async removeComment(memberId: Types.ObjectId, _id: Types.ObjectId): Promise<Comment> {
		return await this.remove(memberId, { _id, memberId });
	}

	/** ADMIN **/

	public async removeCommentByAdmin(adminId: Types.ObjectId, _id: Types.ObjectId): Promise<Comment> {
		return await this.remove(adminId, { _id });
	}

	private async remove(readerId: Types.ObjectId, filter: QueryFilter<Comment>): Promise<Comment> {
		const removed = await this.save(readerId, filter, { commentStatus: DELETE });
		await this.articleService.countComments(removed.articleId, -1);
		return removed;
	}

	private async save(
		readerId: Types.ObjectId,
		filter: QueryFilter<Comment>,
		fields: Partial<Comment>,
	): Promise<Comment> {
		const saved = await this.commentModel
			.findOneAndUpdate({ ...filter, commentStatus: ACTIVE }, { $set: fields }, { returnDocument: 'after' })
			.lean<Comment>()
			.exec();
		if (!saved) throw new NotFoundException(Message.NO_DATA_FOUND);
		return (await this.writerService.withWriters(readerId, [saved]))[0];
	}
}
