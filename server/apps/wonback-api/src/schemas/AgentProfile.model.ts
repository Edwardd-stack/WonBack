import { Schema } from 'mongoose';
import type { AgentProfile } from '../libs/dto/agent/agent-profile.js';
import { AgentStatus, AgentType } from '../libs/enums/agent.enum.js';
import { CaseType } from '../libs/enums/case.enum.js';
import { Language, Region } from '../libs/enums/common.enum.js';

/** What only the specialist and admins may see has `select: false`, so a public query cannot return it by accident. */
const AgentProfileSchema = new Schema<AgentProfile>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true, unique: true },
		agentStatus: { type: String, enum: AgentStatus, default: AgentStatus.PENDING },
		agentStatusReason: { type: String, default: null, select: false },
		agentType: { type: String, enum: AgentType, required: true },
		agentName: { type: String, required: true },
		agentOrganization: { type: String, required: true },
		agentLicenseNo: { type: String, required: true, select: false },
		agentLanguages: { type: [{ type: String, enum: Language }], required: true },
		agentRegions: { type: [{ type: String, enum: Region }], required: true },
		agentCaseTypes: { type: [{ type: String, enum: CaseType }], required: true },
		agentIntro: { type: String, required: true },
		agentLikes: { type: Number, default: 0 },
		agentRank: { type: Number, default: 0 },
		verifiedAt: { type: Date, default: null },
		agentVersion: { type: Number, default: 0 },
	},
	{ timestamps: true, collection: 'agentProfiles' },
);

AgentProfileSchema.index({ agentStatus: 1, agentRank: -1, _id: 1 });

export default AgentProfileSchema;
