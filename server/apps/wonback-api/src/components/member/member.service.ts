import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member.js';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import { MemberStatus } from '../../libs/enums/member.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { AuthService } from '../auth/auth.service.js';

const OWNER_FIELDS = '+memberPhone +memberFullName';

@Injectable()
export class MemberService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly authService: AuthService,
	) {}

	public async signup(input: MemberInput): Promise<Member> {
		const { memberAdultConfirmed: _, memberPassword, ...fields } = input;
		try {
			const member = await this.memberModel.create({
				...fields,
				memberPassword: await this.authService.hashPassword(memberPassword),
				memberAdultConfirmedAt: new Date(),
			});
			return await this.withToken(member.toObject());
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.USED_MEMBER_NICK_OR_PHONE);
			throw err;
		}
	}

	public async login(input: LoginInput): Promise<Member> {
		const member = await this.memberModel
			.findOne({ memberNick: input.memberNick, memberStatus: { $ne: MemberStatus.DELETE } })
			.select(`+memberPassword ${OWNER_FIELDS}`)
			.lean<Member>()
			.exec();

		// The same answer for a wrong nick and a wrong password: it must not reveal who has an account.
		const isMatch = await this.authService.comparePasswords(input.memberPassword, member?.memberPassword ?? '');
		if (!member || !isMatch) throw new UnauthorizedException(Message.WRONG_NICK_OR_PASSWORD);
		if (member.memberStatus === MemberStatus.BLOCK) throw new ForbiddenException(Message.BLOCKED_USER);

		return await this.withToken(member);
	}

	private async withToken(member: Member): Promise<Member> {
		member.accessToken = await this.authService.createToken(member);
		return member;
	}
}
