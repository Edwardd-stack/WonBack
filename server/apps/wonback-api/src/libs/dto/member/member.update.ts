import { Field, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsByteLength, IsEnum, IsMongoId, IsOptional, Matches, MaxLength, ValidateIf } from 'class-validator';
import { MEMBER_IMAGE_PATTERN, NICK_PATTERN, PASSWORD_BYTES, PHONE_PATTERN, toPhoneDigits } from '../../config.js';
import { Language } from '../../enums/common.enum.js';
import { MemberStatus } from '../../enums/member.enum.js';

/** The field may be left out, but not sent as null (`IsOptional` would accept null). */
const IfSent = () => ValidateIf((_, value) => value !== undefined);

/** What members can change about themselves. Role and status are left out on purpose. */
@InputType()
export class MemberUpdate {
	@IfSent()
	@Matches(NICK_PATTERN, { message: 'memberNick must be 3-20 letters, numbers, _ or -' })
	@Field(() => String, { nullable: true })
	memberNick?: string;

	@IfSent()
	@Transform(({ value }) => toPhoneDigits(value))
	@Matches(PHONE_PATTERN, { message: 'memberPhone must be a Korean mobile number' })
	@Field(() => String, { nullable: true })
	memberPhone?: string;

	@IfSent()
	@IsByteLength(...PASSWORD_BYTES)
	@Field(() => String, { nullable: true, description: 'New password. Needs currentPassword' })
	memberPassword?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	currentPassword?: string;

	@IsOptional()
	@MaxLength(100)
	@Field(() => String, { nullable: true })
	memberFullName?: string | null;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	memberLanguage?: Language;

	@IfSent()
	@Matches(MEMBER_IMAGE_PATTERN, { message: 'memberImage must come from imageUploader' })
	@Field(() => String, { nullable: true })
	memberImage?: string;

	@IsOptional()
	@MaxLength(500)
	@Field(() => String, { nullable: true })
	memberDesc?: string | null;
}

@InputType()
export class MemberUpdateByAdmin {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsEnum(MemberStatus)
	@Field(() => MemberStatus)
	memberStatus: MemberStatus;
}
