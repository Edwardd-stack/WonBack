import { Field, InputType } from '@nestjs/graphql';
import { Equals, IsByteLength, IsEnum, IsIn, IsNotEmpty, IsOptional, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { NICK_PATTERN, PASSWORD_BYTES, PHONE_PATTERN, toPhoneDigits } from '../../config.js';
import { Language } from '../../enums/common.enum.js';
import { MemberType } from '../../enums/member.enum.js';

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
