import { ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Message } from '../../../libs/enums/common.enum.js';
import type { GqlContext } from '../../../libs/types/common.js';
import { AuthService } from '../auth.service.js';
import { Roles } from '../decorators/roles.decorator.js';
import { AuthGuard } from './auth.guard.js';

/** Members with one of the roles in `@Roles([...])`. Without that decorator nobody passes. */
@Injectable()
export class RolesGuard extends AuthGuard {
	constructor(
		authService: AuthService,
		private readonly reflector: Reflector,
	) {
		super(authService);
	}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		await super.canActivate(context);

		const roles = this.reflector.get(Roles, context.getHandler()) ?? [];
		const { authMember } = GqlExecutionContext.create(context).getContext<GqlContext>().req;
		if (!authMember || !roles.includes(authMember.memberType)) {
			throw new ForbiddenException(Message.ONLY_SPECIFIC_ROLES_ALLOWED);
		}
		return true;
	}
}
