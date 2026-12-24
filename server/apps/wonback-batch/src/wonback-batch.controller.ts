import { Controller, Get } from '@nestjs/common';

@Controller()
export class WonbackBatchController {
	@Get('health')
	getHealth(): { status: string } {
		return { status: 'ok' };
	}
}
