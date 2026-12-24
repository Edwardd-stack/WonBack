import {
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types, type UpdateQuery } from 'mongoose';
import { Member, Members } from '../../libs/dto/member/member.js';
import { LoginInput, MemberInput, MembersInquiry } from '../../libs/dto/member/member.input.js';
import { MemberUpdate, MemberUpdateByAdmin } from '../../libs/dto/member/member.update.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { MemberStatus } from '../../libs/enums/member.enum.js';
import { containsText, isDuplicateKeyError } from '../../libs/mongo.js';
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

	/**
	 * Ordinary members are private: asking for someone else gives the same answer as an unknown id.
	 * Verified specialists become visible here in stage 2, when `agentProfiles` can tell who is VERIFIED.
	 */
	public async getMember(memberId: Types.ObjectId | null, targetId: Types.ObjectId): Promise<Member> {
		if (!memberId?.equals(targetId)) throw new NotFoundException(Message.NO_DATA_FOUND);

		const member = await this.memberModel.findById(targetId).select(OWNER_FIELDS).lean<Member>().exec();
		if (!member) throw new NotFoundException(Message.NO_DATA_FOUND);
		return member;
	}

	public async updateMember(memberId: Types.ObjectId, input: MemberUpdate): Promise<Member> {
		const { memberPassword, currentPassword, ...fields } = input;
		const update: UpdateQuery<Member> = { $set: fields };

		if (memberPassword) {
			await this.checkPassword(memberId, currentPassword);
			update.$set = { ...fields, memberPassword: await this.authService.hashPassword(memberPassword) };
			update.$inc = { memberTokenVersion: 1 };
		}

		try {
			const member = await this.memberModel
				.findOneAndUpdate({ _id: memberId, memberStatus: MemberStatus.ACTIVE }, update, { returnDocument: 'after' })
				.select(OWNER_FIELDS)
				.lean<Member>()
				.exec();
			if (!member) throw new NotFoundException(Message.NO_DATA_FOUND);
			return await this.withToken(member);
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.USED_MEMBER_NICK_OR_PHONE);
			throw err;
		}
	}

	/** ADMIN **/

	public async getAllMembersByAdmin(input: MembersInquiry): Promise<Members> {
		const { page, limit, sort = 'createdAt', direction = Direction.DESC, search } = input;
		const match: QueryFilter<Member> = {};
		if (search.memberStatus) match.memberStatus = search.memberStatus;
		if (search.memberType) match.memberType = search.memberType;
		if (search.text) match.memberNick = containsText(search.text);

		const [list, total] = await Promise.all([
			this.memberModel
				.find(match)
				.sort({ [sort]: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Member[]>()
				.exec(),
			this.memberModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	public async updateMemberByAdmin(adminId: Types.ObjectId, input: MemberUpdateByAdmin): Promise<Member> {
		// An admin who blocks their own account could not undo it.
		if (adminId.equals(input._id)) throw new ForbiddenException(Message.NOT_ALLOWED_REQUEST);

		const { memberStatus } = input;
		const deletedAt = memberStatus === MemberStatus.DELETE ? new Date() : null;
		const member = await this.memberModel
			.findByIdAndUpdate(input._id, { $set: { memberStatus, deletedAt } }, { returnDocument: 'after' })
			.lean<Member>()
			.exec();
		if (!member) throw new NotFoundException(Message.NO_DATA_FOUND);
		return member;
	}

	private async checkPassword(memberId: Types.ObjectId, password?: string): Promise<void> {
		const member = await this.memberModel.findById(memberId).select('+memberPassword').lean<Member>().exec();
		const isMatch = await this.authService.comparePasswords(password ?? '', member?.memberPassword ?? '');
		if (!isMatch) throw new ForbiddenException(Message.WRONG_PASSWORD);
	}

	private async withToken(member: Member): Promise<Member> {
		member.accessToken = await this.authService.createToken(member);
		return member;
	}
}
