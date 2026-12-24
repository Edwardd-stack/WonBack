import type { Types } from 'mongoose';

export type AiPurpose = 'EVIDENCE' | 'PETITION' | 'MESSAGE';

/** That something was sent to the AI and why, but never what. */
export interface AiUsage {
	memberId: Types.ObjectId;
	aiPurpose: AiPurpose;
	createdAt: Date;
}
