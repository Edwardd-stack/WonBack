import type { Types } from 'mongoose';
import type { LikeGroup } from '../../enums/like.enum.js';

/** Not part of the API: the liked thing shows the number, and `meLiked` to the member. */
export interface Like {
	memberId: Types.ObjectId;
	likeGroup: LikeGroup;
	likeRefId: Types.ObjectId;
	createdAt: Date;
}
