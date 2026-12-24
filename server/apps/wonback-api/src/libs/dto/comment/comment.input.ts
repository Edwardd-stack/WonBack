import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsMongoId, Length, Matches, ValidateNested } from 'class-validator';
import { MAX_COMMENT_LENGTH, NOT_BLANK } from '../../config.js';
import { PageInquiry } from '../common/pagination.js';

@InputType()
export class CommentInput {
	@IsMongoId()
	@Field(() => String)
	articleId: string;

	@Length(1, MAX_COMMENT_LENGTH)
	@Matches(NOT_BLANK)
	@Field(() => String)
	commentContent: string;
}

@InputType()
export class CommentUpdate {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@Length(1, MAX_COMMENT_LENGTH)
	@Matches(NOT_BLANK)
	@Field(() => String)
	commentContent: string;
}

@InputType()
class CommentsSearch {
	@IsMongoId()
	@Field(() => String)
	articleId: string;
}

@InputType()
export class CommentsInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => CommentsSearch)
	@Field(() => CommentsSearch)
	search: CommentsSearch;
}
