import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member.js';
import { Message } from '../../libs/enums/common.enum.js';
import { MemberStatus } from '../../libs/enums/member.enum.js';

interface TokenPayload {
	sub: string;
	version: number;
}

@Injectable()
export class AuthService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly jwtService: JwtService,
	) {}

	public async hashPassword(memberPassword: string): Promise<string> {
		return await bcrypt.hash(memberPassword, 10);
	}

	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		return await bcrypt.compare(password, hashedPassword);
	}

	/** The token can be read by anyone who holds it, so it carries no personal data. */
	public async createToken(member: Member): Promise<string> {
		const payload: TokenPayload = { sub: String(member._id), version: member.memberTokenVersion };
		return await this.jwtService.signAsync(payload);
	}

	/** Loads the member on every request: a block, role change or new password works at once, not after the token expires. */
	public async verifyToken(token: string): Promise<Member> {
		const payload = await this.jwtService.verifyAsync<TokenPayload>(token).catch(() => null);
		if (!payload) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

		const member = await this.memberModel
			.findOne({ _id: payload.sub, memberTokenVersion: payload.version, memberStatus: MemberStatus.ACTIVE })
			.lean<Member>()
			.exec();
		if (!member) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);
		return member;
	}
}
