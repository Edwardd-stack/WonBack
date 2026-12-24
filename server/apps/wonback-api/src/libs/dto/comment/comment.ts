import { Field, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import type { CommentStatus } from '../../enums/comment.enum.js';
import { Writer } from '../board-article/board-article.js';
import { TotalCounter } from '../common/pagination.js';

@ObjectType()
export class Comment {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => String)
	articleId: Types.ObjectId;

	commentStatus: CommentStatus;

	@Field(() => String, { description: 'Plain text' })
	commentContent: string;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** Added for the reader **/

	@Field(() => Writer)
	writer: Writer;

	@Field(() => Boolean)
	isMine: boolean;
}

@ObjectType()
export class Comments {
	@Field(() => [Comment])
	list: Comment[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
