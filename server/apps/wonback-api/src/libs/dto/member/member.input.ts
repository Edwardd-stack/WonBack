import { Field, InputType } from '@nestjs/graphql';
import { Transform, Type } from 'class-transformer';
import {
	Equals,
	IsByteLength,
	IsEnum,
	IsIn,
	IsNotEmpty,
	IsOptional,
	Matches,
	MaxLength,
	ValidateNested,
} from 'class-validator';
import { availableMemberSorts, NICK_PATTERN, PASSWORD_BYTES, PHONE_PATTERN, toPhoneDigits } from '../../config.js';
import { Language } from '../../enums/common.enum.js';
import { MemberStatus, MemberType } from '../../enums/member.enum.js';
import { PageInquiry } from '../common/pagination.js';

@InputType()
export class MemberInput {
	@Matches(NICK_PATTERN, { message: 'memberNick must be 3-20 letters, numbers, _ or -' })
	@Field(() => String)
	memberNick: string;

	@IsByteLength(...PASSWORD_BYTES)
	@Field(() => String)
	memberPassword: string;

	@Transform(({ value }) => toPhoneDigits(value))
	@Matches(PHONE_PATTERN, { message: 'memberPhone must be a Korean mobile number' })
	@Field(() => String)
	memberPhone: string;

	@IsEnum(Language)
	@Field(() => Language)
	memberLanguage: Language;

	@IsOptional()
	@IsIn([MemberType.USER, MemberType.AGENT])
	@Field(() => MemberType, { nullable: true, description: 'USER (default) or AGENT' })
	memberType?: MemberType;

	@Equals(true, { message: 'You must confirm that you are 18 or older' })
	@Field(() => Boolean, { description: 'The member confirms being 18 or older' })
	memberAdultConfirmed: boolean;
}

@InputType()
export class LoginInput {
	@IsNotEmpty()
	@Field(() => String)
	memberNick: string;

	@IsNotEmpty()
	@Field(() => String)
	memberPassword: string;
}

@InputType()
class MISearch {
	@IsOptional()
	@IsEnum(MemberStatus)
	@Field(() => MemberStatus, { nullable: true })
	memberStatus?: MemberStatus;

	@IsOptional()
	@IsEnum(MemberType)
	@Field(() => MemberType, { nullable: true })
	memberType?: MemberType;

	@IsOptional()
	@MaxLength(20)
	@Field(() => String, { nullable: true, description: 'Part of the member nick' })
	text?: string;
}

@InputType()
export class MembersInquiry extends PageInquiry {
	@IsOptional()
	@IsIn(availableMemberSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@ValidateNested()
	@Type(() => MISearch)
	@Field(() => MISearch)
	search: MISearch;
}
