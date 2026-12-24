import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsInt, IsMongoId, IsOptional, Length, Matches, MaxLength, Min } from 'class-validator';
import { MAX_STORY_LENGTH, NOT_BLANK } from '../../config.js';
import { Language } from '../../enums/common.enum.js';
import { IfSent } from '../../validators.js';

@InputType()
export class PetitionInput {
	@IsMongoId()
	@Field(() => String)
	caseId: string;

	@IsEnum(Language)
	@Field(() => Language, { description: 'Language of petitionStory' })
	petitionLanguage: Language;

	@MaxLength(MAX_STORY_LENGTH)
	@Field(() => String, { description: 'In the own words of the worker, in any language' })
	petitionStory: string;

	@IsOptional()
	@MaxLength(MAX_STORY_LENGTH)
	@Field(() => String, { nullable: true, description: 'The same in Korean. Not needed when the story is in Korean' })
	petitionContentKo?: string | null;
}

@InputType()
export class PetitionUpdate {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	petitionLanguage?: Language;

	@IfSent()
	@MaxLength(MAX_STORY_LENGTH)
	@Field(() => String, { nullable: true })
	petitionStory?: string;

	@IsOptional()
	@MaxLength(MAX_STORY_LENGTH)
	@Field(() => String, { nullable: true })
	petitionContentKo?: string | null;

	@IfSent()
	@IsInt()
	@Min(0)
	@Field(() => Int, { nullable: true, description: 'If sent, a newer text of a specialist is not overwritten' })
	petitionVersion?: number;
}

@InputType()
export class PetitionConfirmInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsInt()
	@Min(1)
	@Field(() => Int, { description: 'Version of the calculation that the worker has seen in the preview' })
	calcVersion: number;

	@IsInt()
	@Min(0)
	@Field(() => Int, { description: 'petitionVersion of the text that the worker has seen in the preview' })
	petitionVersion: number;
}

@InputType()
export class PetitionReviewInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@Length(1, MAX_STORY_LENGTH)
	@Matches(NOT_BLANK)
	@Field(() => String)
	petitionContentKo: string;
}
