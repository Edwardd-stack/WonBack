import { NestFactory } from '@nestjs/core';
import { WonbackBatchModule } from './wonback-batch.module.js';

async function bootstrap() {
	const app = await NestFactory.create(WonbackBatchModule);
	await app.listen(process.env.PORT_BATCH ?? 3004);
}
await bootstrap();
