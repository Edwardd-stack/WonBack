import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsMongoId, Length, Matches, ValidateNested } from 'class-validator';
import { availableArticleSorts, MAX_ARTICLE_LENGTH, NOT_BLANK } from '../../config.js';
import { BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum.js';
import { Language } from '../../enums/common.enum.js';
import { IfSent } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';

/** A writer deletes with `removeBoardArticle`. */
const ADMIN_STATUSES = [BoardArticleStatus.ACTIVE, BoardArticleStatus.HOLD];

@InputType()
export class BoardArticleInput {
	@IsEnum(BoardArticleCategory)
	@Field(() => BoardArticleCategory, { description: 'GUIDE and NEWS are written by admins' })
	articleCategory: BoardArticleCategory;

	@IsEnum(Language)
	@Field(() => Language)
	articleLanguage: Language;

	@Length(1, 100)
	@Matches(NOT_BLANK)
	@Field(() => String)
	articleTitle: string;

	@Length(1, MAX_ARTICLE_LENGTH)
	@Matches(NOT_BLANK)
	@Field(() => String)
	articleContent: string;
}

@InputType()
export class BoardArticleUpdate {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IfSent()
	@IsEnum(BoardArticleCategory)
	@Field(() => BoardArticleCategory, { nullable: true })
	articleCategory?: BoardArticleCategory;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	articleLanguage?: Language;

	@IfSent()
	@Length(1, 100)
	@Matches(NOT_BLANK)
	@Field(() => String, { nullable: true })
	articleTitle?: string;

	@IfSent()
	@Length(1, MAX_ARTICLE_LENGTH)
	@Matches(NOT_BLANK)
	@Field(() => String, { nullable: true })
	articleContent?: string;
}

@InputType()
export class BoardArticleStatusInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsIn(ADMIN_STATUSES)
	@Field(() => BoardArticleStatus)
	articleStatus: BoardArticleStatus;
}

@InputType()
class BoardArticlesSearch {
	@IfSent()
	@IsEnum(BoardArticleCategory)
	@Field(() => BoardArticleCategory, { nullable: true })
	articleCategory?: BoardArticleCategory;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	articleLanguage?: Language;

	@IfSent()
	@Length(1, 50)
	@Field(() => String, { nullable: true, description: 'Part of the title or the text' })
	text?: string;

	@IfSent()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true, description: 'Written by the reader' })
	isMine?: boolean;
}

@InputType()
export class BoardArticlesInquiry extends PageInquiry {
	@IfSent()
	@IsIn(availableArticleSorts)
	@Field(() => String, { nullable: true, description: availableArticleSorts.join(' | ') })
	sort?: string;

	@ValidateNested()
	@Type(() => BoardArticlesSearch)
	@Field(() => BoardArticlesSearch)
	search: BoardArticlesSearch;
}

@InputType()
class AllBoardArticlesSearch {
	@IfSent()
	@IsIn(ADMIN_STATUSES)
	@Field(() => BoardArticleStatus, { nullable: true })
	articleStatus?: BoardArticleStatus;

	@IfSent()
	@IsEnum(BoardArticleCategory)
	@Field(() => BoardArticleCategory, { nullable: true })
	articleCategory?: BoardArticleCategory;
}

@InputType()
export class AllBoardArticlesInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => AllBoardArticlesSearch)
	@Field(() => AllBoardArticlesSearch)
	search: AllBoardArticlesSearch;
}
