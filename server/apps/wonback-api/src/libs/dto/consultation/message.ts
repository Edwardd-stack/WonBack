import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsEnum, IsMongoId, Length, Matches, ValidateNested } from 'class-validator';
import type { Types } from 'mongoose';
import { MAX_MESSAGE_LENGTH, NOT_BLANK } from '../../config.js';
import { Language } from '../../enums/common.enum.js';
import { PageInquiry, TotalCounter } from '../common/pagination.js';

@ObjectType()
export class MessageTranslation {
	@Field(() => Language)
	language: Language;

	@Field(() => String)
	text: string;
}

/** `ConsultationMessage` in code, because `Message` is the list of answers of the API. */
@ObjectType({ description: 'Seen by the two members of the consultation only' })
export class ConsultationMessage {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => String)
	consultationId: Types.ObjectId;

	@Field(() => String)
	senderId: Types.ObjectId;

	@Field(() => String)
	messageContent: string;

	@Field(() => [MessageTranslation], { description: 'Made by the AI on request. The original always stays' })
	messageTranslations: MessageTranslation[];

	@Field(() => Date, { nullable: true })
	readAt: Date | null;

	@Field(() => Date)
	createdAt: Date;
}

@ObjectType()
export class ConsultationMessages {
	@Field(() => [ConsultationMessage])
	list: ConsultationMessage[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}

@InputType()
export class MessageInput {
	@IsMongoId()
	@Field(() => String)
	consultationId: string;

	@Length(1, MAX_MESSAGE_LENGTH)
	@Matches(NOT_BLANK)
	@Field(() => String)
	messageContent: string;
}

@InputType()
export class MessageTranslateInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsEnum(Language)
	@Field(() => Language)
	language: Language;
}

@InputType()
export class MessagesSearch {
	@IsMongoId()
	@Field(() => String)
	consultationId: string;
}

@InputType()
export class MessagesInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => MessagesSearch)
	@Field(() => MessagesSearch)
	search: MessagesSearch;
}
