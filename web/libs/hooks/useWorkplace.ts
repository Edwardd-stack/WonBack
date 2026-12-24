import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { GET_MY_WORKPLACES } from '@/apollo/user/query';

const KEY = 'workplace';
const ALL = { page: 1, limit: 50 };

/** The workplaces of the member and the one that the pages show. The choice is kept in this browser. */
export const useWorkplace = () => {
	const [chosen, setChosen] = useState<string | null>(null);
	const { data, loading, error, refetch } = useQuery(GET_MY_WORKPLACES, { variables: { input: ALL } });
	const workplaces = data?.getMyWorkplaces.list ?? [];
	// Read only once there is data, which never happens on the server.
	const id = chosen ?? (data ? localStorage.getItem(KEY) : null);
	const workplace =
		workplaces.find(({ _id }) => _id === id) ?? workplaces.find(({ endedAt }) => !endedAt) ?? workplaces.at(0) ?? null;
	const select = (next: string) => {
		localStorage.setItem(KEY, next);
		setChosen(next);
	};
	return { workplaces, workplace, select, isLoading: loading && !data, error, refetch };
};
