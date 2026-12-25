import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { PUBLIC_DEMO } from '../../../libs/config.js';
import { Message } from '../../../libs/enums/common.enum.js';
import { CLOSED_IN_DEMO } from '../decorators/closed-in-demo.decorator.js';

/** Runs before every request. With `DEMO_MODE=public` it refuses what has `@ClosedInDemo()`. */
@Injectable()
export class DemoGuard implements CanActivate {
	constructor(
		private readonly config: ConfigService,
		private readonly reflector: Reflector,
	) {}

	canActivate(context: ExecutionContext): boolean {
		if (this.config.get<string>('DEMO_MODE') !== PUBLIC_DEMO) return true;
		if (this.reflector.get<boolean>(CLOSED_IN_DEMO, context.getHandler())) {
			throw new ForbiddenException(Message.CLOSED_IN_DEMO);
		}
		return true;
	}
}
