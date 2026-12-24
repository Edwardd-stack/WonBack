import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import MemberSchema from '../../schemas/Member.model.js';
import { AuthService } from './auth.service.js';

@Module({
	imports: [
		MongooseModule.forFeature([{ name: 'Member', schema: MemberSchema }]),
		JwtModule.registerAsync({
			inject: [ConfigService],
			useFactory: (config: ConfigService) => ({
				secret: config.getOrThrow<string>('SECRET_TOKEN'),
				signOptions: { algorithm: 'HS256', expiresIn: '7d' },
				verifyOptions: { algorithms: ['HS256'] },
			}),
		}),
	],
	providers: [AuthService],
	exports: [AuthService, MongooseModule],
})
export class AuthModule {}
