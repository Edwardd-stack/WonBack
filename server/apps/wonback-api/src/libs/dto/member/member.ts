import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { TotalCounter } from '../common/pagination.js';
import { Language } from '../../enums/common.enum.js';
import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum.js';

@ObjectType()
export class Member {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => MemberType)
	memberType: MemberType;

	@Field(() => MemberStatus)
	memberStatus: MemberStatus;

	@Field(() => MemberAuthType)
	memberAuthType: MemberAuthType;

	@Field(() => String, { nullable: true, description: 'Only the member can see it' })
	memberPhone?: string;

	@Field(() => String)
	memberNick: string;

	memberPassword?: string;

	@Field(() => String, { nullable: true, description: 'Only the member can see it' })
	memberFullName?: string | null;

	@Field(() => Language)
	memberLanguage: Language;

	@Field(() => String)
	memberImage: string;

	@Field(() => String, { nullable: true })
	memberDesc?: string | null;

	@Field(() => Int)
	memberArticles: number;

	@Field(() => Int)
	memberFollowers: number;

	@Field(() => Int)
	memberFollowings: number;

	@Field(() => Int)
	memberLikes: number;

	@Field(() => Int)
	memberViews: number;

	@Field(() => Int)
	memberComments: number;

	@Field(() => Int)
	memberRank: number;

	memberAdultConfirmedAt: Date;

	/** Grows when the password changes, so tokens issued before the change stop working. */
	memberTokenVersion: number;

	deletedAt?: Date | null;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	@Field(() => String, { nullable: true })
	accessToken?: string;
}

@ObjectType()
export class Members {
	@Field(() => [Member])
	list: Member[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
