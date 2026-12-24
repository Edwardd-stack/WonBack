'use client';
import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { MemberType } from '@/gql/graphql';
import { homeOf, useRole } from '../hooks/useRole';
import { Loading } from './ui';

/** Sends a member who opened the pages of another role to the own start page. The API refuses the data anyway. */
export const RoleGate = ({ only, children }: { only: MemberType; children: ReactNode }) => {
	const router = useRouter();
	const mine = useRole();
	useEffect(() => {
		if (mine && mine !== only) router.replace(homeOf(mine));
	}, [mine, only, router]);
	return mine === only ? children : <Loading />;
};
