import { Module } from '@nestjs/common';
import { AgentModule } from './agent/agent.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CaseModule } from './case/case.module.js';
import { CommunityModule } from './community/community.module.js';
import { ConsultationModule } from './consultation/consultation.module.js';
import { EvidenceModule } from './evidence/evidence.module.js';
import { MemberModule } from './member/member.module.js';
import { NoticeModule } from './notice/notice.module.js';
import { NotificationModule } from './notification/notification.module.js';
import { PetitionModule } from './petition/petition.module.js';
import { PrivacyConsentModule } from './privacy-consent/privacy-consent.module.js';
import { StatsModule } from './stats/stats.module.js';
import { WageCalculationModule } from './wage-calculation/wage-calculation.module.js';
import { WageRuleModule } from './wage-rule/wage-rule.module.js';
import { WorkLogModule } from './work-log/work-log.module.js';
import { WorkplaceModule } from './workplace/workplace.module.js';

@Module({
	imports: [
		AuthModule,
		MemberModule,
		AgentModule,
		PrivacyConsentModule,
		WorkplaceModule,
		WorkLogModule,
		EvidenceModule,
		CaseModule,
		ConsultationModule,
		WageRuleModule,
		WageCalculationModule,
		PetitionModule,
		NotificationModule,
		NoticeModule,
		CommunityModule,
		StatsModule,
	],
})
export class ComponentsModule {}
