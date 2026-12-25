import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import GraphQLUpload from 'graphql-upload/GraphQLUpload.mjs';
import type { FileUpload } from 'graphql-upload/processRequest.mjs';
import type { Types } from 'mongoose';
import { Member, Members } from '../../libs/dto/member/member.js';
import { LoginInput, MemberInput, MembersInquiry } from '../../libs/dto/member/member.input.js';
import { MemberUpdate, MemberUpdateByAdmin } from '../../libs/dto/member/member.update.js';
import { ImageTarget } from '../../libs/enums/image.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { saveImage } from '../../libs/image.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { ClosedInDemo } from '../auth/decorators/closed-in-demo.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { MemberService } from './member.service.js';

@Resolver()
export class MemberResolver {
	constructor(private readonly memberService: MemberService) {}

	@Mutation(() => Member)
	public async signup(@Args('input') input: MemberInput): Promise<Member> {
		return await this.memberService.signup(input);
	}

	@Mutation(() => Member)
	public async login(@Args('input') input: LoginInput): Promise<Member> {
		return await this.memberService.login(input);
	}

	@UseGuards(AuthGuard)
	@Query(() => String)
	public checkAuth(@AuthMember('memberNick') memberNick: string): string {
		return memberNick;
	}

	@UseGuards(AuthGuard)
	@Query(() => Member)
	public async getMyProfile(@AuthMember('_id') memberId: Types.ObjectId): Promise<Member> {
		return await this.memberService.getMember(memberId, memberId);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Member)
	public async getMember(
		@Args('memberId', { type: () => String }, ParseObjectIdPipe) targetId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId | null,
	): Promise<Member> {
		return await this.memberService.getMember(memberId, targetId);
	}

	@ClosedInDemo()
	@UseGuards(AuthGuard)
	@Mutation(() => Member)
	public async updateMember(
		@Args('input') input: MemberUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Member> {
		return await this.memberService.updateMember(memberId, input);
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Query(() => Members)
	public async getAllMembersByAdmin(@Args('input') input: MembersInquiry): Promise<Members> {
		return await this.memberService.getAllMembersByAdmin(input);
	}

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => Member)
	public async updateMemberByAdmin(
		@Args('input') input: MemberUpdateByAdmin,
		@AuthMember('_id') adminId: Types.ObjectId,
	): Promise<Member> {
		return await this.memberService.updateMemberByAdmin(adminId, input);
	}

	/** UPLOADER **/

	/** Profile and article images only. Evidence files are private and never go here. */
	@ClosedInDemo()
	@UseGuards(AuthGuard)
	@Mutation(() => String)
	public async imageUploader(
		@Args('file', { type: () => GraphQLUpload }) file: FileUpload,
		@Args('target', { type: () => ImageTarget }) target: ImageTarget,
	): Promise<string> {
		return await saveImage(file, target);
	}
}
