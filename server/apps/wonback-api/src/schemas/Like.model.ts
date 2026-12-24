import { Schema } from 'mongoose';
import type { Like } from '../libs/dto/like/like.js';
import { LikeGroup } from '../libs/enums/like.enum.js';

const LikeSchema = new Schema<Like>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
		likeGroup: { type: String, enum: LikeGroup, required: true },
		likeRefId: { type: Schema.Types.ObjectId, required: true },
	},
	{ timestamps: { createdAt: true, updatedAt: false }, collection: 'likes' },
);

LikeSchema.index({ memberId: 1, likeGroup: 1, likeRefId: 1 }, { unique: true });

export default LikeSchema;
