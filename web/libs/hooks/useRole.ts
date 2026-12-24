import { useQuery } from '@apollo/client/react';
import { GET_MY_PROFILE } from '@/apollo/user/query';
import type { MemberType } from '@/gql/graphql';

export const HOMES: Record<MemberType, string> = { USER: '/my', AGENT: '/agent', ADMIN: '/admin' };

export const homeOf = (role: MemberType | undefined): string => HOMES[role ?? 'USER'];

/** Decides which menu is shown. What a member may read or change is decided by the API. */
export const useRole = (skip = false): MemberType | undefined =>
	useQuery(GET_MY_PROFILE, { skip, fetchPolicy: 'cache-first' }).data?.getMyProfile.memberType;
