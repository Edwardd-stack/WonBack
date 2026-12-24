import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { WonbackBatchModule } from './../src/wonback-batch.module.js';

describe('wonback-batch (e2e)', () => {
	let app: INestApplication<App>;

	beforeAll(async () => {
		const moduleRef = await Test.createTestingModule({ imports: [WonbackBatchModule] }).compile();
		app = moduleRef.createNestApplication();
		await app.init();
	});

	afterAll(() => app.close());

	it('GET /health', () => request(app.getHttpServer()).get('/health').expect(200, { status: 'ok' }));
});
