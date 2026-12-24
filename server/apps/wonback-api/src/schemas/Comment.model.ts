import { Schema } from 'mongoose';
import type { Comment } from '../libs/dto/comment/comment.js';
import { CommentStatus } from '../libs/enums/comment.enum.js';

const CommentSchema = new Schema<Comment>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		articleId: { type: Schema.Types.ObjectId, ref: 'BoardArticle', required: true, immutable: true },
		commentStatus: { type: String, enum: CommentStatus, default: CommentStatus.ACTIVE },
		commentContent: { type: String, required: true },
	},
	{ timestamps: true, collection: 'comments' },
);

CommentSchema.index({ articleId: 1, commentStatus: 1, createdAt: 1 });

export default CommentSchema;
