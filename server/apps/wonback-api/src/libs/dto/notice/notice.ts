import { Field, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { Language } from '../../enums/common.enum.js';
import { NoticeCategory, NoticeStatus } from '../../enums/notice.enum.js';
import { TotalCounter } from '../common/pagination.js';

@ObjectType()
export class Notice {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => NoticeCategory)
	noticeCategory: NoticeCategory;

	@Field(() => NoticeStatus)
	noticeStatus: NoticeStatus;

	@Field(() => Language)
	noticeLanguage: Language;

	@Field(() => String)
	noticeTitle: string;

	@Field(() => String, { description: 'Plain text' })
	noticeContent: string;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}

@ObjectType()
export class Notices {
	@Field(() => [Notice])
	list: Notice[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
