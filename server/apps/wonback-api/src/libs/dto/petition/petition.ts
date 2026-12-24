import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { Language } from '../../enums/common.enum.js';
import { PetitionStatus } from '../../enums/petition.enum.js';

@ObjectType({ description: 'A summary of hours and pay with the own words of the worker, for a PDF' })
export class Petition {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => String)
	caseId: Types.ObjectId;

	@Field(() => PetitionStatus)
	petitionStatus: PetitionStatus;

	@Field(() => Language)
	petitionLanguage: Language;

	@Field(() => String)
	petitionStory: string;

	@Field(() => String, { nullable: true })
	petitionContentKo: string | null;

	@Field(() => String, {
		nullable: true,
		description: 'The Korean text of the AI, translated back on its own. Gone when one of the texts changes',
	})
	petitionBackTranslation: string | null;

	@Field(() => Int, { nullable: true, description: 'Fixed when confirmed. A draft shows the newest calculation' })
	calcVersion: number | null;

	/** Names on the document. Fixed when confirmed, so a later change of the profile does not reach it. */
	petitionWriter: string | null;
	petitionWorkplace: string | null;

	@Field(() => Date, { nullable: true })
	confirmedAt: Date | null;

	__v: number;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}
