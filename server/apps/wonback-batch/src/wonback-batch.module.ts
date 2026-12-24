import { Module } from '@nestjs/common';
import { WonbackBatchController } from './wonback-batch.controller.js';

@Module({
	controllers: [WonbackBatchController],
})
export class WonbackBatchModule {}
