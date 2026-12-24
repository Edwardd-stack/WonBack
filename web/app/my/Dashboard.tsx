'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { CLOCK_IN, CLOCK_OUT, UNDO_CLOCK_OUT } from '@/apollo/user/mutation';
import { GET_MY_CASES, GET_WORK_LOG_SUMMARY, GET_WORK_LOGS } from '@/apollo/user/query';
import type { WorkLogFieldsFragment, WorkplaceFieldsFragment } from '@/gql/graphql';
import { Empty, ErrorNote, LinkCard, Loading, Page, Row, Section } from '@/libs/components/ui';
import { WorkplacePicker } from '@/libs/components/WorkplacePicker';
import { addDays, monthOf, toKstDate, toKstTime } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';
import { useToday } from '@/libs/hooks/useToday';
import { useWorkplace } from '@/libs/hooks/useWorkplace';

const MINUTE = 60_000;
/** As long as the API allows it. */
const UNDO_MINUTES = 5;
/** Longer shifts cannot be clocked out: the end is entered by hand. */
const MAX_SHIFT_MINUTES = 24 * 60;

/** The time now, renewed while the page is open. */
const useNow = (every: number) => {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), every);
		return () => clearInterval(timer);
	}, [every]);
	return now;
};

const BigTime = ({ children }: { children: ReactNode }) => (
	<Typography
		sx={{ fontSize: { xs: 46, sm: 54 }, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.04em', my: 1.5 }}
	>
		{children}
	</Typography>
);

const Clock = ({ workplace }: { workplace: WorkplaceFieldsFragment }) => {
	const t = useTranslations('dash');
	const { duration, date } = useFormat();
	const now = useNow(15_000);
	const today = toKstDate(now);
	const { data, error, refetch } = useQuery(GET_WORK_LOGS, {
		variables: {
			input: {
				page: 1,
				limit: 50,
				direction: 'DESC',
				search: { workplaceId: workplace._id, from: addDays(today, -31), to: today },
			},
		},
	});
	const options = { refetchQueries: [GET_WORK_LOGS, GET_WORK_LOG_SUMMARY], awaitRefetchQueries: true };
	const [clockIn, starting] = useMutation(CLOCK_IN, options);
	const [clockOut, ending] = useMutation(CLOCK_OUT, options);
	const [undo, undoing] = useMutation(UNDO_CLOCK_OUT, options);
	const isBusy = starting.loading || ending.loading || undoing.loading;
	const failure = starting.error ?? ending.error ?? undoing.error;

	if (error && !data) return <ErrorNote error={error} onRetry={refetch} />;
	if (!data) return <Loading />;

	const logs = data.getWorkLogs.list;
	const minutesSince = (instant: string) => Math.max(0, Math.floor((now - Date.parse(instant)) / MINUTE));
	const open = logs.find((log) => log.workStatus === 'WORKED' && !log.workEndAt);
	const justEnded = logs.find(
		({ workSource, workEndAt, workHistory }) =>
			workSource === 'CLOCK' && workEndAt && workHistory.length === 0 && minutesSince(workEndAt) < UNDO_MINUTES,
	);
	const place = workplace.workplaceName;
	const run = (action: Promise<unknown>) => void action.catch(() => undefined);
	const press = (action: () => Promise<unknown>) => () => {
		starting.reset();
		ending.reset();
		undoing.reset();
		run(action());
	};
	const manual = (log?: WorkLogFieldsFragment) => (
		<Button
			href={log ? `/my/worklogs?month=${monthOf(log.workDate)}&edit=${log._id}` : `/my/worklogs?add=${today}`}
			size="small"
			variant="text"
			sx={{ color: 'text.secondary', fontWeight: 500 }}
		>
			{t(log ? 'enterEnd' : 'manual')}
		</Button>
	);

	if (open?.workStartAt) {
		const minutes = minutesSince(open.workStartAt);
		const time = toKstTime(open.workStartAt);
		if (minutes > MAX_SHIFT_MINUTES) {
			return (
				<>
					<Typography variant="h1">{t('forgotten', { date: date(open.workDate), time })}</Typography>
					{manual(open)}
				</>
			);
		}
		const planned = (workplace.weeklyHours / workplace.workDays.length) * 60;
		return (
			<>
				<Typography variant="h1">{t('working')}</Typography>
				<Typography sx={{ color: 'text.secondary', fontSize: 15 }}>{t('since', { place, time })}</Typography>
				<BigTime>{duration(minutes)}</BigTime>
				<LinearProgress
					variant="determinate"
					value={Math.min(100, (minutes / (planned + workplace.breakMinutes)) * 100)}
					aria-label={t('working')}
					sx={{ height: 10, borderRadius: 5, bgcolor: 'divider' }}
				/>
				<Box
					sx={{
						display: 'flex',
						justifyContent: 'space-between',
						gap: 2,
						color: 'text.secondary',
						fontSize: 14,
						mb: 2,
					}}
				>
					<span>{t('breakLater')}</span>
					<Box component="span" sx={{ textAlign: 'right' }}>
						{t('planned', { time: duration(planned) })}
					</Box>
				</Box>
				<ErrorNote error={failure} />
				<Button
					variant="contained"
					disabled={isBusy}
					onClick={press(() => clockOut({ variables: { workLogId: open._id } }))}
				>
					{t('clockOut')}
				</Button>
				{manual(open)}
			</>
		);
	}

	const start = (
		<Button
			variant="contained"
			disabled={isBusy}
			onClick={press(() => clockIn({ variables: { workplaceId: workplace._id } }))}
		>
			{t('clockIn')}
		</Button>
	);
	if (justEnded?.workStartAt && justEnded.workEndAt) {
		const { workStartAt, workEndAt, workBreakMinutes } = justEnded;
		return (
			<>
				<Typography variant="h1">{t('done')}</Typography>
				<Typography sx={{ color: 'text.secondary', fontSize: 15 }}>
					{place} · {toKstTime(workStartAt)}–{toKstTime(workEndAt)}
				</Typography>
				<BigTime>{duration((Date.parse(workEndAt) - Date.parse(workStartAt)) / MINUTE - workBreakMinutes)}</BigTime>
				<Box
					component="output"
					sx={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: 1.5,
						bgcolor: 'surface.soft',
						borderRadius: 1,
						py: 1.25,
						pl: 2.25,
						pr: 1.25,
					}}
				>
					{t('wrongPress')}
					<Button
						size="small"
						disabled={isBusy}
						onClick={press(() => undo({ variables: { workLogId: justEnded._id } }))}
						sx={{ bgcolor: 'surface.badge' }}
					>
						{t('undo')}
					</Button>
				</Box>
				<ErrorNote error={failure} />
				{start}
			</>
		);
	}
	return (
		<>
			<Typography variant="h1">{t('notWorking')}</Typography>
			<Typography sx={{ color: 'text.secondary', mb: 1.5 }}>
				{place} · {t('notWorkingText')}
			</Typography>
			<ErrorNote error={failure} />
			{start}
			{manual()}
		</>
	);
};

const Month = ({ workplaceId }: { workplaceId: string }) => {
	const t = useTranslations('dash');
	const hours = useTranslations('hours');
	const { duration, monthShort } = useFormat();
	const month = monthOf(useToday());
	const { data } = useQuery(GET_WORK_LOG_SUMMARY, { variables: { input: { workplaceId, month } } });
	const summary = data?.getWorkLogSummary;
	if (!summary) return null;
	return (
		<Section
			divided
			title={t('monthWork', { month: monthShort(month) })}
			action={
				<Typography sx={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>
					{duration(summary.workedMinutes)}
				</Typography>
			}
		>
			<Row label={hours('regular')}>{duration(summary.regularMinutes)}</Row>
			{summary.overtimeMinutes > 0 && <Row label={hours('overtime')}>{duration(summary.overtimeMinutes)}</Row>}
			{summary.holidayMinutes > 0 && <Row label={hours('holiday')}>{duration(summary.holidayMinutes)}</Row>}
			{summary.nightMinutes > 0 && <Row label={hours('nightIncluded')}>{duration(summary.nightMinutes)}</Row>}
		</Section>
	);
};

const LastCase = ({ workplaceId }: { workplaceId: string }) => {
	const t = useTranslations('dash');
	const { monthShort } = useFormat();
	const { data } = useQuery(GET_MY_CASES, {
		variables: { input: { page: 1, limit: 1, direction: 'DESC', search: { workplaceId } } },
	});
	if (!data) return null;
	const last = data.getMyCases.list.at(0);
	return (
		<Box sx={{ px: 2, pb: 3 }}>
			{last ? (
				<LinkCard
					href={`/my/cases/${last._id}/result`}
					title={t('lastCheck', { month: monthShort(monthOf(last.casePeriodEnd)) })}
					text={t(last.caseCalcVersion > 0 ? 'resultReady' : 'notCalculated')}
				/>
			) : (
				<LinkCard href="/my/cases/new" title={t('checkPay')} text={t('checkPayText')} />
			)}
		</Box>
	);
};

const FirstSteps = () => {
	const t = useTranslations('dash');
	return (
		<>
			<Empty title={t('emptyTitle')} text={t('emptyText')} href="/my/workplaces/new" action={t('addWorkplace')} />
			<Section divided title={t('how')} sx={{ gap: 2.5 }}>
				{([1, 2, 3] as const).map((step) => (
					<Box key={step} sx={{ display: 'flex', gap: 2 }}>
						<Box
							sx={{
								width: 32,
								height: 32,
								flex: 'none',
								borderRadius: '50%',
								display: 'grid',
								placeItems: 'center',
								bgcolor: 'surface.badge',
								color: 'primary.light',
								fontWeight: 800,
							}}
						>
							{step}
						</Box>
						<Box>
							<Typography variant="h3">{t(`how${step}`)}</Typography>
							<Typography sx={{ color: 'text.secondary', fontSize: 15 }}>{t(`how${step}Text`)}</Typography>
						</Box>
					</Box>
				))}
			</Section>
		</>
	);
};

export const Dashboard = () => {
	const places = useWorkplace();
	const { workplace, isLoading, error, refetch } = places;
	if (isLoading) return <Loading />;
	if (!workplace) {
		return <Page>{error ? <ErrorNote error={error} onRetry={refetch} /> : <FirstSteps />}</Page>;
	}
	return (
		<Page wide>
			<WorkplacePicker {...places} />
			<Box sx={{ display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, gap: { md: 4 } }}>
				<Section>
					<Clock key={workplace._id} workplace={workplace} />
				</Section>
				<Box>
					<Month workplaceId={workplace._id} />
					<LastCase workplaceId={workplace._id} />
				</Box>
			</Box>
		</Page>
	);
};
