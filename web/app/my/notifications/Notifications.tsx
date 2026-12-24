'use client';
import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { READ_ALL_NOTIFICATIONS, READ_NOTIFICATION } from '@/apollo/user/mutation';
import { GET_NOTIFICATIONS, GET_UNREAD_COUNT } from '@/apollo/user/query';
import type { GetNotificationsQuery } from '@/gql/graphql';
import { ErrorNote, Loading, Page, Section } from '@/libs/components/ui';
import { formatDate, monthOf, toKstDate } from '@/libs/date';

const PAGE = 20;

type Item = GetNotificationsQuery['getNotifications']['list'][number];

/** Where the thing it is about can be seen or put right. */
const hrefOf = ({ notificationGroup, notificationRefId, notificationDate }: Item): string => {
	switch (notificationGroup) {
		case 'CASE':
			return `/my/cases/${notificationRefId}/result`;
		case 'WORK_LOG':
			return `/my/worklogs?edit=${notificationRefId}${notificationDate ? `&month=${monthOf(notificationDate)}` : ''}`;
		case 'CONSULTATION':
			return `/my/consultations/${notificationRefId}`;
		case 'ARTICLE':
			return `/community/${notificationRefId}`;
		case 'MEMBER':
			return '/agent';
	}
};

export const Notifications = () => {
	const t = useTranslations('notif');
	const common = useTranslations('common');
	const { data, error, refetch, fetchMore } = useQuery(GET_NOTIFICATIONS, {
		variables: { input: { page: 1, limit: PAGE, direction: 'DESC', search: {} } },
	});
	const options = { refetchQueries: [GET_NOTIFICATIONS, GET_UNREAD_COUNT] };
	const [read] = useMutation(READ_NOTIFICATION, options);
	const [readAll, reading] = useMutation(READ_ALL_NOTIFICATIONS, options);
	if (!data && !error) return <Loading />;

	const list = data?.getNotifications.list ?? [];
	const total = data?.getNotifications.metaCounter.at(0)?.total ?? 0;
	const hasNew = list.some(({ notificationStatus }) => notificationStatus === 'WAIT');
	const more = () =>
		fetchMore({
			variables: { input: { page: Math.floor(list.length / PAGE) + 1, limit: PAGE, direction: 'DESC', search: {} } },
			updateQuery: (before, { fetchMoreResult: next }) => {
				const known = new Set(before.getNotifications.list.map(({ _id }) => _id));
				const added = next.getNotifications.list.filter(({ _id }) => !known.has(_id));
				return { getNotifications: { ...next.getNotifications, list: [...before.getNotifications.list, ...added] } };
			},
		});

	return (
		<Page title={t('title')}>
			<Section sx={{ pt: 0.5, gap: 0.5 }}>
				<ErrorNote error={error ?? reading.error} onRetry={error && refetch} />
				{data && list.length === 0 && <Typography sx={{ color: 'text.secondary' }}>{t('none')}</Typography>}
				{hasNew && (
					<Button
						size="small"
						variant="text"
						disabled={reading.loading}
						onClick={() => void readAll().catch(() => undefined)}
						sx={{ alignSelf: 'flex-end' }}
					>
						{t('readAll')}
					</Button>
				)}
				<Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
					{list.map((item) => {
						const isNew = item.notificationStatus === 'WAIT';
						return (
							<li key={item._id}>
								<Box
									component={Link}
									href={hrefOf(item)}
									onClick={() => {
										if (isNew) void read({ variables: { notificationId: item._id } }).catch(() => undefined);
									}}
									sx={{
										display: 'flex',
										flexDirection: 'column',
										gap: 0.25,
										py: 1.75,
										borderBottom: 1,
										borderColor: 'divider',
										color: isNew ? 'text.primary' : 'text.secondary',
										textDecoration: 'none',
									}}
								>
									<Box sx={{ fontWeight: isNew ? 700 : 500 }}>
										{t(item.notificationType, { date: item.notificationDate ? formatDate(item.notificationDate) : '' })}
									</Box>
									<Box sx={{ fontSize: 14, color: 'text.secondary' }}>
										{formatDate(toKstDate(item.createdAt))}
										{isNew && ` · ${t('new')}`}
									</Box>
								</Box>
							</li>
						);
					})}
				</Box>
				{list.length < total && (
					<Button variant="soft" onClick={() => void more()} sx={{ mt: 1 }}>
						{common('more')}
					</Button>
				)}
			</Section>
		</Page>
	);
};
