import { createRequire } from 'node:module';
import { INestApplication } from '@nestjs/common';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import type { Connection } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// NestJS loads the CommonJS copy of graphql, and a schema can only be printed by the copy that built it.
const { printSchema } = createRequire(import.meta.url)('graphql') as typeof import('graphql');

describe('wonback-api (e2e)', () => {
	let app: INestApplication<App>;

	beforeAll(async () => {
		const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
		app = moduleRef.createNestApplication();
		await app.init();
	});

	afterAll(() => app.close());

	it('GET /health', () => request(app.getHttpServer()).get('/health').expect(200, { status: 'ok' }));

	it('connects to MongoDB', () => {
		expect(app.get<Connection>(getConnectionToken()).readyState).toBe(1);
	});

	/** The web client takes its types from this file. After a change of the API: `npm run schema`. */
	it('has an up-to-date schema.gql', async () => {
		const schema = printSchema(app.get(GraphQLSchemaHost).schema);
		await expect(schema + '\n').toMatchFileSnapshot('../../../schema.gql');
	});
});
