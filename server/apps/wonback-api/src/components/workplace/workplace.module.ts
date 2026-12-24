import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import WorkplaceSchema from '../../schemas/Workplace.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { WorkplaceResolver } from './workplace.resolver.js';
import { WorkplaceService } from './workplace.service.js';

@Module({
	imports: [AuthModule, MongooseModule.forFeature([{ name: 'Workplace', schema: WorkplaceSchema }])],
	providers: [WorkplaceResolver, WorkplaceService],
	exports: [WorkplaceService],
})
export class WorkplaceModule {}
