import { resolve } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import graphqlUploadExpress from 'graphql-upload/graphqlUploadExpress.mjs';
import { getUploadDir, MAX_EVIDENCE_BYTES } from './libs/config.js';

/** Shared by `main.ts` and the e2e tests, so the tests run the same app. */
export const setupApp = (app: NestExpressApplication): void => {
	app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
	app.enableCors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3000' });
	app.use('/graphql', graphqlUploadExpress({ maxFileSize: MAX_EVIDENCE_BYTES, maxFiles: 1 }));
	app.useStaticAssets(resolve(getUploadDir()), {
		prefix: '/uploads',
		index: false,
		setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
	});
};
