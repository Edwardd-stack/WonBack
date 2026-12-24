import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { MemberModule } from './member/member.module.js';
import { PrivacyConsentModule } from './privacy-consent/privacy-consent.module.js';

@Module({ imports: [AuthModule, MemberModule, PrivacyConsentModule] })
export class ComponentsModule {}
