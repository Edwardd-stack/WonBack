import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types } from 'mongoose';
import type { Like } from '../../libs/dto/like/like.js';
import type { LikeGroup } from '../../libs/enums/like.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';

@Injectable()
export class LikeService {
	constructor(@InjectModel('Like') private readonly likeModel: Model<Like>) {}

	/** Adds or takes back a like. Returns how much the number changes: two taps at once count once. */
	public async toggleLike(memberId: Types.ObjectId, likeGroup: LikeGroup, likeRefId: Types.ObjectId): Promise<number> {
		const like = { memberId, likeGroup, likeRefId };
		if ((await this.likeModel.deleteOne(like).exec()).deletedCount) return -1;
		try {
			await this.likeModel.create(like);
			return 1;
		} catch (err) {
			if (isDuplicateKeyError(err)) return 0;
			throw err;
		}
	}

	public async getLikedIds(memberId: Types.ObjectId, likeGroup: LikeGroup): Promise<Types.ObjectId[]> {
		return await this.likeModel.distinct('likeRefId', { memberId, likeGroup }).exec();
	}

	/** Which of these the member has liked, as strings. A guest has liked nothing. */
	public async findLiked(
		memberId: Types.ObjectId | null,
		likeGroup: LikeGroup,
		ids: Types.ObjectId[],
	): Promise<Set<string>> {
		if (!memberId || !ids.length) return new Set();
		const liked = await this.likeModel.distinct('likeRefId', { memberId, likeGroup, likeRefId: { $in: ids } }).exec();
		return new Set(liked.map(String));
	}
}
