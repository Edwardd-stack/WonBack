import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { MemberModule } from './member/member.module.js';

@Module({ imports: [AuthModule, MemberModule] })
export class ComponentsModule {}
