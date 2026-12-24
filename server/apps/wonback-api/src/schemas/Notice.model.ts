import { Schema } from 'mongoose';
import type { Notice } from '../libs/dto/notice/notice.js';
import { Language } from '../libs/enums/common.enum.js';
import { NoticeCategory, NoticeStatus } from '../libs/enums/notice.enum.js';

const NoticeSchema = new Schema<Notice>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		noticeCategory: { type: String, enum: NoticeCategory, required: true },
		noticeStatus: { type: String, enum: NoticeStatus, default: NoticeStatus.HOLD },
		noticeLanguage: { type: String, enum: Language, required: true },
		noticeTitle: { type: String, required: true },
		noticeContent: { type: String, required: true },
	},
	{ timestamps: true, collection: 'notices' },
);

NoticeSchema.index({ noticeStatus: 1, noticeCategory: 1, noticeLanguage: 1, createdAt: 1 });

export default NoticeSchema;
