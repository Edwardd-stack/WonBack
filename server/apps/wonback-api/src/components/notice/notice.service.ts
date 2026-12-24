import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { Notice, Notices } from '../../libs/dto/notice/notice.js';
import { NoticeInput, NoticesInquiry, NoticeUpdate } from '../../libs/dto/notice/notice.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { NoticeStatus } from '../../libs/enums/notice.enum.js';

@Injectable()
export class NoticeService {
	constructor(@InjectModel('Notice') private readonly noticeModel: Model<Notice>) {}

	public async getNotices(memberType: MemberType | null, input: NoticesInquiry): Promise<Notices> {
		const { page, limit, direction = -1, search } = input;
		const match: QueryFilter<Notice> = { noticeStatus: NoticeStatus.ACTIVE };
		if (memberType === MemberType.ADMIN) {
			match.noticeStatus = search.noticeStatus ?? { $ne: NoticeStatus.DELETE };
		}
		if (search.noticeCategory) match.noticeCategory = search.noticeCategory;
		if (search.noticeLanguage) match.noticeLanguage = search.noticeLanguage;
		const [list, total] = await Promise.all([
			this.noticeModel
				.find(match)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Notice[]>()
				.exec(),
			this.noticeModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	/** ADMIN **/

	public async createNoticeByAdmin(memberId: Types.ObjectId, input: NoticeInput): Promise<Notice> {
		return (await this.noticeModel.create(Object.assign({}, input, { memberId }))).toObject();
	}

	public async updateNoticeByAdmin({ _id, ...fields }: NoticeUpdate): Promise<Notice> {
		return await this.save(_id, fields);
	}

	public async removeNoticeByAdmin(noticeId: Types.ObjectId): Promise<Notice> {
		return await this.save(noticeId, { noticeStatus: NoticeStatus.DELETE });
	}

	private async save(_id: Types.ObjectId | string, fields: Partial<Notice>): Promise<Notice> {
		const saved = await this.noticeModel
			.findOneAndUpdate(
				{ _id, noticeStatus: { $ne: NoticeStatus.DELETE } },
				{ $set: fields },
				{ returnDocument: 'after' },
			)
			.lean<Notice>()
			.exec();
		if (!saved) throw new NotFoundException(Message.NO_DATA_FOUND);
		return saved;
	}
}
