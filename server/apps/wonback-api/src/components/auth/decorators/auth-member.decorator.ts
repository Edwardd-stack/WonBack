import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Member } from '../../../libs/dto/member/member.js';
import type { GqlContext } from '../../../libs/types/common.js';

/** The signed-in member, or one of their fields: `@AuthMember('_id')`. null for a guest. */
export const AuthMember = createParamDecorator((field: keyof Member | undefined, context: ExecutionContext) => {
	const { authMember } = GqlExecutionContext.create(context).getContext<GqlContext>().req;
	if (!authMember) return null;
	return field ? authMember[field] : authMember;
});
