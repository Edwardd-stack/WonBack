import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { MemberResolver } from './member.resolver.js';
import { MemberService } from './member.service.js';

@Module({
	imports: [AuthModule],
	providers: [MemberResolver, MemberService],
	exports: [MemberService],
})
export class MemberModule {}
