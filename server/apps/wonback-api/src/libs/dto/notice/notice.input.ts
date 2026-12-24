import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsMongoId, Length, Matches, ValidateNested } from 'class-validator';
import { NOT_BLANK } from '../../config.js';
import { Language } from '../../enums/common.enum.js';
import { NoticeCategory, NoticeStatus } from '../../enums/notice.enum.js';
import { IfSent } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';

/** Removing has its own mutation. */
const EDITABLE = [NoticeStatus.HOLD, NoticeStatus.ACTIVE];

@InputType()
export class NoticeInput {
	@IsEnum(NoticeCategory)
	@Field(() => NoticeCategory)
	noticeCategory: NoticeCategory;

	@IfSent()
	@IsIn(EDITABLE)
	@Field(() => NoticeStatus, { nullable: true, description: 'HOLD (default) is not shown to members' })
	noticeStatus?: NoticeStatus;

	@IsEnum(Language)
	@Field(() => Language)
	noticeLanguage: Language;

	@Length(1, 100)
	@Matches(NOT_BLANK)
	@Field(() => String)
	noticeTitle: string;

	@Length(1, 5000)
	@Matches(NOT_BLANK)
	@Field(() => String)
	noticeContent: string;
}

@InputType()
export class NoticeUpdate {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IfSent()
	@IsEnum(NoticeCategory)
	@Field(() => NoticeCategory, { nullable: true })
	noticeCategory?: NoticeCategory;

	@IfSent()
	@IsIn(EDITABLE)
	@Field(() => NoticeStatus, { nullable: true })
	noticeStatus?: NoticeStatus;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	noticeLanguage?: Language;

	@IfSent()
	@Length(1, 100)
	@Matches(NOT_BLANK)
	@Field(() => String, { nullable: true })
	noticeTitle?: string;

	@IfSent()
	@Length(1, 5000)
	@Matches(NOT_BLANK)
	@Field(() => String, { nullable: true })
	noticeContent?: string;
}

@InputType()
class NoticeSearch {
	@IfSent()
	@IsEnum(NoticeCategory)
	@Field(() => NoticeCategory, { nullable: true })
	noticeCategory?: NoticeCategory;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	noticeLanguage?: Language;

	@IfSent()
	@IsIn(EDITABLE)
	@Field(() => NoticeStatus, { nullable: true, description: 'Admins only. Everyone else sees ACTIVE' })
	noticeStatus?: NoticeStatus;
}

@InputType()
export class NoticesInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => NoticeSearch)
	@Field(() => NoticeSearch)
	search: NoticeSearch;
}
