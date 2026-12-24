import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { DatabaseModule } from './database/database.module.js';
import { validateEnv } from './libs/env.js';

@Module({
	imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }), DatabaseModule],
	controllers: [AppController],
})
export class AppModule {}
