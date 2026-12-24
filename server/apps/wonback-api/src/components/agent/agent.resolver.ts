import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { AgentProfile, AgentProfiles } from '../../libs/dto/agent/agent-profile.js';
import {
	AgentProfileInput,
	AgentProfileUpdate,
	AgentsInquiry,
	AgentVerifyInput,
	AllAgentsInquiry,
} from '../../libs/dto/agent/agent-profile.input.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { AgentService } from './agent.service.js';

@Resolver()
export class AgentResolver {
	constructor(private readonly agentService: AgentService) {}

	@UseGuards(WithoutGuard)
	@Query(() => AgentProfiles, { description: 'Verified specialists only' })
	public async getAgents(
		@Args('input') input: AgentsInquiry,
		@AuthMember('_id') memberId: Types.ObjectId | null,
	): Promise<AgentProfiles> {
		return await this.agentService.getAgents(memberId, input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => AgentProfile, { description: 'A verified specialist, by memberId' })
	public async getAgent(
		@Args('agentId', { type: () => String }, ParseObjectIdPipe) agentId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId | null,
	): Promise<AgentProfile> {
		return await this.agentService.getAgent(memberId, agentId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => AgentProfile, { description: 'Saves a specialist, or takes it back' })
	public async likeTargetAgent(
		@Args('agentId', { type: () => String }, ParseObjectIdPipe) agentId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<AgentProfile> {
		return await this.agentService.likeTargetAgent(memberId, agentId);
	}

	/** AGENT **/

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => AgentProfile, { description: 'Waits for an admin before anyone can see it' })
	public async createAgentProfile(
		@Args('input') input: AgentProfileInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<AgentProfile> {
		return await this.agentService.createAgentProfile(memberId, input);
	}

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => AgentProfile)
	public async updateAgentProfile(
		@Args('input') input: AgentProfileUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<AgentProfile> {
		return await this.agentService.updateAgentProfile(memberId, input);
	}

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => AgentProfile, { nullable: true })
	public async getMyAgentProfile(@AuthMember('_id') memberId: Types.ObjectId): Promise<AgentProfile | null> {
		return await this.agentService.getMyAgentProfile(memberId);
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Query(() => AgentProfiles, { description: 'The longest waiting first' })
	public async getAllAgentProfilesByAdmin(@Args('input') input: AllAgentsInquiry): Promise<AgentProfiles> {
		return await this.agentService.getAllAgentProfilesByAdmin(input);
	}

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => AgentProfile, { description: 'Anything else than VERIFIED ends the access to cases at once' })
	public async verifyAgentProfileByAdmin(@Args('input') input: AgentVerifyInput): Promise<AgentProfile> {
		return await this.agentService.verifyAgentProfileByAdmin(input);
	}
}
