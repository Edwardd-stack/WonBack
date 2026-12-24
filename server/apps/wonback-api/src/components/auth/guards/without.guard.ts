import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from './auth.guard.js';

/** Open to everyone. Members are recognised, others continue as a guest. */
@Injectable()
export class WithoutGuard extends AuthGuard {
	async canActivate(context: ExecutionContext): Promise<boolean> {
		try {
			return await super.canActivate(context);
		} catch (err) {
			if (err instanceof UnauthorizedException) return true;
			throw err;
		}
	}
}
