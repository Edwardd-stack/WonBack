import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Shared by `main.ts` and the e2e tests, so the tests run the same app. */
export const setupApp = (app: INestApplication): void => {
	app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
	app.enableCors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3000' });
};
