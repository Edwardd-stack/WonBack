import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Message } from '../../../libs/enums/common.enum.js';
import type { GqlContext } from '../../../libs/types/common.js';
import { AuthService } from '../auth.service.js';

/** Members only. */
@Injectable()
export class AuthGuard implements CanActivate {
	constructor(private readonly authService: AuthService) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const { req } = GqlExecutionContext.create(context).getContext<GqlContext>();
		const [type, token] = req.headers.authorization?.split(' ') ?? [];
		if (type !== 'Bearer' || !token) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

		req.authMember = await this.authService.verifyToken(token);
		return true;
	}
}
