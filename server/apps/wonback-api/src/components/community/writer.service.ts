import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types } from 'mongoose';
import type { Writer } from '../../libs/dto/board-article/board-article.js';
import type { Member } from '../../libs/dto/member/member.js';
import { AgentStatus } from '../../libs/enums/agent.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AgentService } from '../agent/agent.service.js';

@Injectable()
export class WriterService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private readonly agentService: AgentService,
	) {}

	/** Adds who wrote each text. Nobody can pass as a specialist before an admin has checked them. */
	public async withWriters<T extends { memberId: Types.ObjectId }>(
		readerId: Types.ObjectId | null,
		texts: T[],
	): Promise<(T & { writer: Writer; isMine: boolean })[]> {
		const ids = texts.map(({ memberId }) => memberId);
		const [members, agents] = await Promise.all([
			this.memberModel
				.find({ _id: { $in: ids } })
				.select('memberNick memberType')
				.lean<Member[]>()
				.exec(),
			this.agentService.getNames(ids),
		]);
		const byId = new Map(members.map((member) => [String(member._id), member]));
		return texts.map((text) => {
			const id = String(text.memberId);
			const agent = agents.get(id);
			const member = byId.get(id);
			const isVerified = member?.memberType === MemberType.AGENT && agent?.agentStatus === AgentStatus.VERIFIED;
			const writer: Writer = isVerified
				? { name: agent.agentName, memberType: MemberType.AGENT, agentId: text.memberId }
				: {
						name: member?.memberNick ?? '',
						memberType: member?.memberType === MemberType.ADMIN ? MemberType.ADMIN : MemberType.USER,
						agentId: null,
					};
			return Object.assign(text, { writer, isMine: id === String(readerId) });
		});
	}
}
