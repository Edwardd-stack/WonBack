import { Controller, Get, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { WonbackBatchService } from './wonback-batch.service.js';

const SEOUL = { timeZone: 'Asia/Seoul', waitForCompletion: true };

/** The times. What is done stands in the service. Running a job twice does no harm. */
@Controller()
export class WonbackBatchController {
	private readonly logger = new Logger('Batch');

	constructor(private readonly batchService: WonbackBatchService) {}

	@Get('health')
	public getHealth(): { status: string } {
		return { status: 'ok' };
	}

	@Cron(CronExpression.EVERY_DAY_AT_9AM, { name: 'batchDeadlineReminder', ...SEOUL })
	public async batchDeadlineReminder(): Promise<void> {
		await this.run('batchDeadlineReminder', () => this.batchService.batchDeadlineReminder());
	}

	@Cron(CronExpression.EVERY_HOUR, { name: 'batchOpenShiftReminder', ...SEOUL })
	public async batchOpenShiftReminder(): Promise<void> {
		await this.run('batchOpenShiftReminder', () => this.batchService.batchOpenShiftReminder());
	}

	/** A failed run is logged and the next one tries again. */
	private async run(name: string, job: () => Promise<number>): Promise<void> {
		try {
			this.logger.log(`${name}: ${await job()} new`);
		} catch (err) {
			this.logger.error(`${name} failed`, err);
		}
	}
}
