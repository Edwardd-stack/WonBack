import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum.js';
import { Language } from '../../enums/common.enum.js';
import { MemberType } from '../../enums/member.enum.js';
import { TotalCounter } from '../common/pagination.js';

/** What readers see of a member. */
@ObjectType()
export class Writer {
	@Field(() => String, { description: 'The nick, or the name of a verified specialist' })
	name: string;

	@Field(() => MemberType, { description: 'AGENT only while the specialist is verified' })
	memberType: MemberType;

	@Field(() => String, { nullable: true, description: 'For the page of a verified specialist' })
	agentId: Types.ObjectId | null;
}

@ObjectType()
export class BoardArticle {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => BoardArticleCategory)
	articleCategory: BoardArticleCategory;

	@Field(() => BoardArticleStatus)
	articleStatus: BoardArticleStatus;

	@Field(() => Language)
	articleLanguage: Language;

	@Field(() => String)
	articleTitle: string;

	@Field(() => String, { description: 'Plain text' })
	articleContent: string;

	@Field(() => Int)
	articleLikes: number;

	@Field(() => Int)
	articleComments: number;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** Added for the reader **/

	@Field(() => Writer)
	writer: Writer;

	@Field(() => Boolean)
	isMine: boolean;

	@Field(() => Boolean)
	meLiked: boolean;
}

@ObjectType()
export class BoardArticles {
	@Field(() => [BoardArticle])
	list: BoardArticle[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
