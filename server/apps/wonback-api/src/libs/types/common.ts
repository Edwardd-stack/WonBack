import type { Request } from 'express';
import type { Member } from '../dto/member/member.js';

/** `authMember` is set by a guard, never read from the request body. */
export type AuthRequest = Request & { authMember?: Member | null };

export interface GqlContext {
	req: AuthRequest;
}
