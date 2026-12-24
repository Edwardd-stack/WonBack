import { Schema } from 'mongoose';
import type { Member } from '../libs/dto/member/member.js';
import { Language } from '../libs/enums/common.enum.js';
import { MemberAuthType, MemberStatus, MemberType } from '../libs/enums/member.enum.js';

/**
 * Private fields have `select: false`, so a query returns them only when it asks for them by name.
 * `aggregate()` ignores this setting: use `find()` for members.
 */
const MemberSchema = new Schema<Member>(
	{
		memberType: { type: String, enum: MemberType, default: MemberType.USER },
		memberStatus: { type: String, enum: MemberStatus, default: MemberStatus.ACTIVE },
		memberAuthType: { type: String, enum: MemberAuthType, default: MemberAuthType.PHONE },
		memberPhone: { type: String, required: true, unique: true, select: false },
		memberNick: { type: String, required: true, unique: true },
		memberPassword: { type: String, required: true, select: false },
		memberFullName: { type: String, select: false },
		memberLanguage: { type: String, enum: Language, required: true },
		memberImage: { type: String, default: '' },
		memberDesc: { type: String },
		memberArticles: { type: Number, default: 0 },
		memberFollowers: { type: Number, default: 0 },
		memberFollowings: { type: Number, default: 0 },
		memberLikes: { type: Number, default: 0 },
		memberViews: { type: Number, default: 0 },
		memberComments: { type: Number, default: 0 },
		memberRank: { type: Number, default: 0 },
		memberAdultConfirmedAt: { type: Date, required: true },
		memberTokenVersion: { type: Number, default: 0 },
		deletedAt: { type: Date },
	},
	{ timestamps: true, collection: 'members' },
);

export default MemberSchema;
