'use client';
import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { REMOVE_WORKPLACE } from '@/apollo/user/mutation';
import { GET_MY_WORKPLACES } from '@/apollo/user/query';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Empty, ErrorNote, LinkCard, Loading, Page, Section } from '@/libs/components/ui';
import { useFormat } from '@/libs/hooks/useFormat';
import { useWorkplace } from '@/libs/hooks/useWorkplace';

export const Workplaces = () => {
	const t = useTranslations('workplace');
	const dash = useTranslations('dash');
	const common = useTranslations('common');
	const { won, date } = useFormat();
	const { workplaces, isLoading, error, refetch } = useWorkplace();
	const [removing, setRemoving] = useState<string | null>(null);
	const [remove, { error: removeError, loading }] = useMutation(REMOVE_WORKPLACE, {
		refetchQueries: [GET_MY_WORKPLACES],
	});

	if (isLoading) return <Loading />;
	return (
		<Page title={t('title')} back="/my/account">
			{error && <ErrorNote error={error} onRetry={refetch} />}
			{!error && workplaces.length === 0 && (
				<Empty
					title={dash('emptyTitle')}
					text={dash('emptyText')}
					href="/my/workplaces/new"
					action={dash('addWorkplace')}
				/>
			)}
			{workplaces.length > 0 && (
				<Section sx={{ pt: 1 }}>
					<ErrorNote error={removeError} />
					{workplaces.map(({ _id, workplaceName, wageType, wageAmount, endedAt }) => (
						<Box key={_id} sx={{ display: 'flex', flexDirection: 'column' }}>
							<LinkCard
								icon="building"
								href={`/my/workplaces/${_id}`}
								title={workplaceName}
								text={`${t(wageType)} ${won(wageAmount)} · ${endedAt ? t('ended', { date: date(endedAt) }) : t('current')}`}
							/>
							<Button
								size="small"
								variant="text"
								aria-label={`${common('remove')}: ${workplaceName}`}
								onClick={() => setRemoving(_id)}
								sx={{ alignSelf: 'flex-end', color: 'text.secondary' }}
							>
								{common('remove')}
							</Button>
						</Box>
					))}
					<Button href="/my/workplaces/new" variant="contained">
						{t('new')}
					</Button>
				</Section>
			)}
			<ConfirmDialog
				isOpen={removing !== null}
				text={t('removeAsk')}
				action={common('remove')}
				isBusy={loading}
				onClose={() => setRemoving(null)}
				onConfirm={() => {
					if (removing) {
						void remove({ variables: { workplaceId: removing } })
							.catch(() => undefined)
							.finally(() => setRemoving(null));
					}
				}}
			/>
		</Page>
	);
};
