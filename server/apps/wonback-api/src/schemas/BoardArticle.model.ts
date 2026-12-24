import { Schema } from 'mongoose';
import type { BoardArticle } from '../libs/dto/board-article/board-article.js';
import { BoardArticleCategory, BoardArticleStatus } from '../libs/enums/board-article.enum.js';
import { Language } from '../libs/enums/common.enum.js';

const BoardArticleSchema = new Schema<BoardArticle>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		articleCategory: { type: String, enum: BoardArticleCategory, required: true },
		articleStatus: { type: String, enum: BoardArticleStatus, default: BoardArticleStatus.ACTIVE },
		articleLanguage: { type: String, enum: Language, required: true },
		articleTitle: { type: String, required: true },
		articleContent: { type: String, required: true },
		articleLikes: { type: Number, default: 0 },
		articleComments: { type: Number, default: 0 },
	},
	{ timestamps: true, collection: 'boardArticles' },
);

BoardArticleSchema.index({ articleStatus: 1, articleCategory: 1, articleLanguage: 1, createdAt: 1 });

export default BoardArticleSchema;
