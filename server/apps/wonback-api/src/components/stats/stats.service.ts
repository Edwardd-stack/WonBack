import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { STATS_MINIMUM } from '../../libs/config.js';
import type { AgentProfile } from '../../libs/dto/agent/agent-profile.js';
import type { AiUsage } from '../../libs/dto/ai/ai-usage.js';
import type { BoardArticle } from '../../libs/dto/board-article/board-article.js';
import type { Case } from '../../libs/dto/case/case.js';
import type { Consultation } from '../../libs/dto/consultation/consultation.js';
import type { Member } from '../../libs/dto/member/member.js';
import { DashboardStats, PublicStats } from '../../libs/dto/stats/stats.js';
import { AgentStatus } from '../../libs/enums/agent.enum.js';
import { BoardArticleStatus } from '../../libs/enums/board-article.enum.js';
import { CaseStatus } from '../../libs/enums/case.enum.js';
import { ConsultationStatus } from '../../libs/enums/consultation.enum.js';
import { MemberStatus } from '../../libs/enums/member.enum.js';

const DAY = 24 * 60 * 60 * 1000;

@Injectable()
export class StatsService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		@InjectModel('AgentProfile') private readonly agentModel: Model<AgentProfile>,
		@InjectModel('Case') private readonly caseModel: Model<Case>,
		@InjectModel('Consultation') private readonly consultationModel: Model<Consultation>,
		@InjectModel('BoardArticle') private readonly articleModel: Model<BoardArticle>,
		@InjectModel('AiUsage') private readonly aiUsageModel: Model<AiUsage>,
	) {}

	public async getPublicStats(): Promise<PublicStats> {
		const [byCaseType, byRegion, byIndustry] = await Promise.all([
			this.countWorkers<PublicStats['byCaseType'][number]>('caseTypes'),
			this.countWorkers<PublicStats['byRegion'][number]>('caseRegion'),
			this.countWorkers<PublicStats['byIndustry'][number]>('caseIndustry'),
		]);
		return { minimum: STATS_MINIMUM, byCaseType, byRegion, byIndustry };
	}

	/** ADMIN **/

	public async getDashboardStatsByAdmin(): Promise<DashboardStats> {
		const since = (days: number) => ({ createdAt: { $gte: new Date(Date.now() - days * DAY) } });
		const isMember = { memberStatus: { $ne: MemberStatus.DELETE } };
		const [members, newMembers, waitingAgents, openCases, activeConsultations, articles, aiRequests] =
			await Promise.all([
				this.memberModel.countDocuments(isMember).exec(),
				this.memberModel.countDocuments({ ...isMember, ...since(30) }).exec(),
				this.agentModel.countDocuments({ agentStatus: AgentStatus.PENDING }).exec(),
				this.caseModel.countDocuments({ caseStatus: CaseStatus.SUBMITTED, deletedAt: null }).exec(),
				this.consultationModel.countDocuments({ consultationStatus: ConsultationStatus.ACCEPTED }).exec(),
				this.articleModel.countDocuments({ articleStatus: BoardArticleStatus.ACTIVE }).exec(),
				this.aiUsageModel.countDocuments(since(1)).exec(),
			]);
		return { members, newMembers, waitingAgents, openCases, activeConsultations, articles, aiRequests };
	}

	/**
	 * Counts people, not cases: five cases of one worker are still one person. Exact numbers would show when
	 * one person is added, so they are rounded down.
	 */
	private async countWorkers<T extends { key: string; workers: number }>(
		field: 'caseTypes' | 'caseRegion' | 'caseIndustry',
	): Promise<T[]> {
		const workers = { $multiply: [{ $floor: { $divide: ['$workers', STATS_MINIMUM] } }, STATS_MINIMUM] };
		return await this.caseModel
			.aggregate<T>([
				{ $match: { deletedAt: null, caseCalcVersion: { $gt: 0 } } },
				{ $unwind: `$${field}` },
				{ $group: { _id: { key: `$${field}`, memberId: '$memberId' } } },
				{ $group: { _id: '$_id.key', workers: { $sum: 1 } } },
				{ $match: { workers: { $gte: STATS_MINIMUM } } },
				{ $project: { _id: 0, key: '$_id', workers } },
				{ $sort: { workers: -1, key: 1 } },
			])
			.exec();
	}
}
