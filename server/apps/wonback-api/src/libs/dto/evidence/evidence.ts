import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { AiStatus, EvidenceType } from '../../enums/evidence.enum.js';
import { TotalCounter } from '../common/pagination.js';
import { EvidenceData } from './evidence-data.js';

@ObjectType({ description: 'A private document. The file itself opens only through getEvidenceUrl' })
export class Evidence {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => String)
	workplaceId: Types.ObjectId;

	@Field(() => String, { nullable: true, description: 'Only documents attached to a case can be shared later' })
	caseId: Types.ObjectId | null;

	@Field(() => EvidenceType)
	evidenceType: EvidenceType;

	@Field(() => String)
	evidenceTitle: string;

	/** Name in the private folder. Never sent to a client. */
	evidenceFileKey: string;

	@Field(() => String)
	evidenceMime: string;

	@Field(() => Int, { description: 'Bytes' })
	evidenceSize: number;

	@Field(() => String, { description: 'SHA-256 of the file, calculated by the server' })
	evidenceHash: string;

	@Field(() => Date, { description: 'When the worker confirmed that ID numbers are hidden' })
	evidenceMaskConfirmedAt: Date;

	@Field(() => String, { nullable: true, description: 'Date on the document, YYYY-MM-DD' })
	evidenceDate: DateString | null;

	@Field(() => AiStatus)
	aiStatus: AiStatus;

	aiStartedAt: Date | null;

	@Field(() => EvidenceData, { nullable: true, description: 'Suggested by the AI. Never used in a calculation' })
	aiData: EvidenceData | null;

	@Field(() => EvidenceData, { nullable: true, description: 'Checked by the worker against the document' })
	confirmedData: EvidenceData | null;

	@Field(() => Date, { nullable: true })
	confirmedAt: Date | null;

	deletedAt: Date | null;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}

@ObjectType()
export class Evidences {
	@Field(() => [Evidence])
	list: Evidence[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}

@ObjectType()
export class SignedUrl {
	@Field(() => String, { description: 'Path on the API server. Opens the file without a login until expiresAt' })
	url: string;

	@Field(() => Date)
	expiresAt: Date;
}
