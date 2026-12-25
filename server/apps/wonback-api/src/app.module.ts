import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { AppController } from './app.controller.js';
import { DemoGuard } from './components/auth/guards/demo.guard.js';
import { ComponentsModule } from './components/components.module.js';
import { DatabaseModule } from './database/database.module.js';
import { validateEnv } from './libs/env.js';
import { formatError } from './libs/format-error.js';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
		GraphQLModule.forRoot<ApolloDriverConfig>({
			driver: ApolloDriver,
			autoSchemaFile: true,
			sortSchema: true,
			formatError,
		}),
		DatabaseModule,
		ComponentsModule,
	],
	controllers: [AppController],
	providers: [{ provide: APP_GUARD, useClass: DemoGuard }],
})
export class AppModule {}
