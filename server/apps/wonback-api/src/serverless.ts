import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';

/** The same app as in `main.ts`, but the platform receives the requests. Used by `api/index.js` on Vercel. */
const app = await NestFactory.create<NestExpressApplication>(AppModule);
setupApp(app);
await app.init();

export default app.getHttpAdapter().getInstance();
