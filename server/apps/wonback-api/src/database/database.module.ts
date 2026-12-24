import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
	imports: [
		MongooseModule.forRootAsync({
			inject: [ConfigService],
			useFactory: (config: ConfigService) => ({
				uri: config.getOrThrow<string>('MONGO_URI'),
				serverSelectionTimeoutMS: 5000,
				// The server accepts requests only after the unique indexes exist.
				waitForModelInit: true,
			}),
		}),
	],
})
export class DatabaseModule {}
