import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { AgentProfile, AgentProfiles } from '../../libs/dto/agent/agent-profile.js';
import {
	AgentProfileInput,
	AgentProfileUpdate,
	AgentsInquiry,
	AgentVerifyInput,
	AllAgentsInquiry,
} from '../../libs/dto/agent/agent-profile.input.js';
import type { Member } from '../../libs/dto/member/member.js';
import { AgentStatus } from '../../libs/enums/agent.enum.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum.js';
import { NotificationGroup, NotificationType } from '../../libs/enums/notification.enum.js';
import { containsText, isDuplicateKeyError } from '../../libs/mongo.js';
import { LikeService } from '../like/like.service.js';
import { NotificationService } from '../notification/notification.service.js';

const PRIVATE_FIELDS = '+agentStatusReason +agentLicenseNo';
/** What an admin has checked. */
const CHECKED_FIELDS = ['agentType', 'agentName', 'agentOrganization', 'agentLicenseNo'] as const;

@Injectable()
export class AgentService {
	constructor(
		@InjectModel('AgentProfile') private readonly agentModel: Model<AgentProfile>,
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly likeService: LikeService,
		private readonly notificationService: NotificationService,
	) {}

	public async createAgentProfile(memberId: Types.ObjectId, input: AgentProfileInput): Promise<AgentProfile> {
		try {
			return (await this.agentModel.create(Object.assign({}, input, { memberId }))).toObject();
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.AGENT_PROFILE_EXISTS);
			throw err;
		}
	}

	public async updateAgentProfile(memberId: Types.ObjectId, input: AgentProfileUpdate): Promise<AgentProfile> {
		const current = await this.findMine(memberId);
		const changes = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
		const isCheckedAgain =
			current.agentStatus === AgentStatus.REJECTED ||
			(current.agentStatus === AgentStatus.VERIFIED &&
				CHECKED_FIELDS.some((field) => input[field] !== undefined && input[field] !== current[field]));
		// A suspended profile can be corrected, but only an admin can bring it back.
		if (isCheckedAgain) Object.assign(changes, { agentStatus: AgentStatus.PENDING, verifiedAt: null });
		return await this.save(current, changes);
	}

	/** null until the specialist has written one. */
	public async getMyAgentProfile(memberId: Types.ObjectId): Promise<AgentProfile | null> {
		return await this.agentModel.findOne({ memberId }).select(PRIVATE_FIELDS).lean<AgentProfile>().exec();
	}

	public async getAgents(viewerId: Types.ObjectId | null, input: AgentsInquiry): Promise<AgentProfiles> {
		const { page, limit, search } = input;
		const inactive = await this.memberModel
			.distinct('_id', { memberType: MemberType.AGENT, memberStatus: { $ne: MemberStatus.ACTIVE } })
			.exec();
		const match: QueryFilter<AgentProfile> = { agentStatus: AgentStatus.VERIFIED, memberId: { $nin: inactive } };
		if (search.isLiked) {
			const liked = viewerId ? await this.likeService.getLikedIds(viewerId, LikeGroup.MEMBER) : [];
			match.memberId = { $in: liked, $nin: inactive };
		}
		if (search.agentType) match.agentType = search.agentType;
		if (search.agentLanguage) match.agentLanguages = search.agentLanguage;
		if (search.agentRegion) match.agentRegions = search.agentRegion;
		if (search.agentCaseType) match.agentCaseTypes = search.agentCaseType;
		if (search.text) {
			const text = containsText(search.text);
			match.$or = [{ agentName: text }, { agentOrganization: text }];
		}
		const [found, total] = await Promise.all([
			this.agentModel
				.find(match)
				.sort({ agentRank: Direction.DESC, _id: Direction.ASC })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<AgentProfile[]>()
				.exec(),
			this.agentModel.countDocuments(match).exec(),
		]);
		return { list: await this.withLikes(viewerId, found), metaCounter: [{ total }] };
	}

	/** Anyone else than a verified specialist gives the same answer as an unknown id. */
	public async getAgent(viewerId: Types.ObjectId | null, agentId: Types.ObjectId): Promise<AgentProfile> {
		const [agent] = await this.withLikes(viewerId, [await this.findVerified(agentId)]);
		return agent;
	}

	public async likeTargetAgent(memberId: Types.ObjectId, agentId: Types.ObjectId): Promise<AgentProfile> {
		await this.findVerified(agentId);
		const change = await this.likeService.toggleLike(memberId, LikeGroup.MEMBER, agentId);
		if (change) await this.agentModel.updateOne({ memberId: agentId }, { $inc: { agentLikes: change } }).exec();
		return await this.getAgent(memberId, agentId);
	}

	public async findVerified(agentId: Types.ObjectId | string): Promise<AgentProfile> {
		const [agent, member] = await Promise.all([
			this.agentModel.findOne({ memberId: agentId, agentStatus: AgentStatus.VERIFIED }).lean<AgentProfile>().exec(),
			this.memberModel.exists({ _id: agentId, memberStatus: MemberStatus.ACTIVE }).exec(),
		]);
		if (!agent || !member) throw new NotFoundException(Message.NO_DATA_FOUND);
		return agent;
	}

	/** For what a specialist does. The answer tells why it is not possible yet. */
	public async checkVerified(memberId: Types.ObjectId): Promise<AgentProfile> {
		const agent = await this.getMyAgentProfile(memberId);
		if (agent?.agentStatus !== AgentStatus.VERIFIED) throw new ForbiddenException(Message.AGENT_NOT_VERIFIED);
		return agent;
	}

	/** By member id, whatever the status is now: a consultation still names its specialist. */
	public async getNames(agentIds: Types.ObjectId[]): Promise<Map<string, AgentProfile>> {
		const found = await this.agentModel
			.find({ memberId: { $in: agentIds } })
			.lean<AgentProfile[]>()
			.exec();
		return new Map(found.map((agent) => [String(agent.memberId), agent]));
	}

	/** ADMIN **/

	/** The oldest request first. */
	public async getAllAgentProfilesByAdmin(input: AllAgentsInquiry): Promise<AgentProfiles> {
		const { page, limit, direction = Direction.ASC, search } = input;
		const match = search.agentStatus ? { agentStatus: search.agentStatus } : {};
		const [list, total] = await Promise.all([
			this.agentModel
				.find(match)
				.select(PRIVATE_FIELDS)
				.sort({ updatedAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<AgentProfile[]>()
				.exec(),
			this.agentModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	public async verifyAgentProfileByAdmin(input: AgentVerifyInput): Promise<AgentProfile> {
		const { _id, agentStatus, agentVersion } = input;
		const isVerified = agentStatus === AgentStatus.VERIFIED;
		const agentStatusReason = isVerified ? null : input.agentStatusReason?.trim();
		if (agentStatusReason === undefined || agentStatusReason === '') {
			throw new BadRequestException(Message.REASON_REQUIRED);
		}
		const current = await this.agentModel.findById(_id).lean<AgentProfile>().exec();
		if (!current) throw new NotFoundException(Message.NO_DATA_FOUND);
		const saved = await this.save(
			{ _id: current._id, agentVersion },
			{ agentStatus, agentStatusReason, verifiedAt: isVerified ? new Date() : null },
		);
		await this.notificationService.send({
			recipientId: saved.memberId,
			notificationType: NotificationType.AGENT_VERIFIED,
			notificationGroup: NotificationGroup.MEMBER,
			notificationRefId: saved.memberId,
			detail: saved.agentVersion,
		});
		return saved;
	}

	private async findMine(memberId: Types.ObjectId): Promise<AgentProfile> {
		const profile = await this.getMyAgentProfile(memberId);
		if (!profile) throw new NotFoundException(Message.NO_DATA_FOUND);
		return profile;
	}

	private async save(
		{ _id, agentVersion }: Pick<AgentProfile, '_id' | 'agentVersion'>,
		fields: Partial<AgentProfile>,
	): Promise<AgentProfile> {
		const saved = await this.agentModel
			.findOneAndUpdate({ _id, agentVersion }, { $set: fields, $inc: { agentVersion: 1 } }, { returnDocument: 'after' })
			.select(PRIVATE_FIELDS)
			.lean<AgentProfile>()
			.exec();
		if (!saved) throw new ConflictException(Message.CHANGED_MEANWHILE);
		return saved;
	}

	private async withLikes(viewerId: Types.ObjectId | null, agents: AgentProfile[]): Promise<AgentProfile[]> {
		const ids = agents.map(({ memberId }) => memberId);
		const liked = await this.likeService.findLiked(viewerId, LikeGroup.MEMBER, ids);
		return agents.map((agent) => Object.assign(agent, { meLiked: liked.has(String(agent.memberId)) }));
	}
}
