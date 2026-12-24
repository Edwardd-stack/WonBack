'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { REMOVE_WORK_LOG } from '@/apollo/user/mutation';
import { GET_WORK_LOG_SUMMARY, GET_WORK_LOGS } from '@/apollo/user/query';
import type { WorkLogFieldsFragment, WorkplaceFieldsFragment } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Choice } from '@/libs/components/fields';
import { Icon } from '@/libs/components/icons';
import { Empty, ErrorNote, Loading, Mark, Note, Page, Row, Section } from '@/libs/components/ui';
import { WorkplacePicker } from '@/libs/components/WorkplacePicker';
import {
	addDays,
	addMonths,
	firstDay,
	lastDay,
	monthOf,
	toKstDate,
	toKstTime,
	weekdayOf,
	type DateString,
	type MonthString,
} from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';
import { useToday } from '@/libs/hooks/useToday';
import { useWorkplace } from '@/libs/hooks/useWorkplace';
import { getAxis, getParts, getWeeks, type Part, type WorkDaySummary } from './bars';
import { WorkLogEditor } from './WorkLogEditor';

interface Day {
	date: DateString;
	logs: WorkLogFieldsFragment[];
	split?: WorkDaySummary;
	parts: Part[];
	minutes: number;
}

const hoursOf = (minutes: number) => String(Math.round((minutes / 60) * 10) / 10);
const workedMinutes = ({ workStartAt, workEndAt, workBreakMinutes }: WorkLogFieldsFragment) =>
	workStartAt && workEndAt ? (Date.parse(workEndAt) - Date.parse(workStartAt)) / 60_000 - workBreakMinutes : 0;

/** All records of a month. Half a month at a time stays under the limit of one page. */
const useMonth = (workplaceId: string, month: MonthString) => {
	const half = `${month}-15`;
	const variables = (from: DateString, to: DateString) => ({
		input: { page: 1, limit: 50, direction: 'ASC' as const, search: { workplaceId, from, to } },
	});
	const first = useQuery(GET_WORK_LOGS, { variables: variables(firstDay(month), half) });
	const second = useQuery(GET_WORK_LOGS, { variables: variables(addDays(half, 1), lastDay(month)) });
	const summary = useQuery(GET_WORK_LOG_SUMMARY, { variables: { input: { workplaceId, month } } });

	const error = first.error ?? second.error ?? summary.error;
	const refetch = () => Promise.all([first.refetch(), second.refetch(), summary.refetch()]);
	if (!first.data || !second.data || !summary.data) return { error, refetch };

	const totals = summary.data.getWorkLogSummary;
	const logs = [...first.data.getWorkLogs.list, ...second.data.getWorkLogs.list];
	const dates = [...new Set(logs.map(({ workDate }) => workDate))].toSorted((a, b) => (a < b ? -1 : 1));
	const days = dates.map((date): Day => {
		const ofDay = logs.filter(({ workDate }) => workDate === date);
		const split = totals.days.find((day) => day.date === date);
		return {
			date,
			logs: ofDay,
			split,
			parts: getParts(date, ofDay, split),
			minutes: ofDay.reduce((sum, log) => sum + workedMinutes(log), 0),
		};
	});
	return { error, refetch, totals, days };
};

const Bars = ({
	days,
	selected,
	onSelect,
}: {
	days: Day[];
	selected: DateString | null;
	onSelect: (date: DateString) => void;
}) => {
	const t = useTranslations('log');
	const weekday = useTranslations('weekday');
	const { duration } = useFormat();
	const { from, to, ticks } = getAxis(days.flatMap(({ parts }) => parts));
	const at = (minute: number) => `${((minute - from) / (to - from)) * 100}%`;

	return (
		<Box component="section" aria-label={t('barsLabel')} sx={{ px: 3 }}>
			<Box
				aria-hidden
				sx={{ position: 'relative', height: 20, ml: '58px', mr: '42px', fontSize: 13, color: 'text.secondary' }}
			>
				{ticks.map((hour, i) => (
					<Box
						key={hour}
						sx={{
							position: 'absolute',
							whiteSpace: 'nowrap',
							left: at(hour * 60),
							transform: i === 0 ? 'none' : i === ticks.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)',
						}}
					>
						{hour % 24 === 0 && hour > 0 ? 24 : hour % 24}
					</Box>
				))}
			</Box>
			{days.map(({ date, logs, parts, minutes }, i) => {
				const isNewWeek = i > 0 && weekdayOf(date) === 'MON';
				const isSelected = date === selected;
				const status = logs[0].workStatus;
				return (
					<Box
						key={date}
						component="button"
						type="button"
						aria-pressed={isSelected}
						aria-label={`${weekday(weekdayOf(date))} ${Number(date.slice(8))}, ${status === 'WORKED' ? duration(minutes) : t(`statuses.${status}`)}`}
						onClick={() => onSelect(date)}
						sx={{
							width: 'calc(100% + 20px)',
							mx: '-10px',
							px: '10px',
							mt: isNewWeek ? 1.25 : 0,
							height: 28,
							border: 0,
							borderRadius: '8px',
							display: 'flex',
							alignItems: 'center',
							gap: 1.25,
							cursor: 'pointer',
							font: 'inherit',
							fontSize: 14,
							fontWeight: isSelected ? 800 : 500,
							color: 'text.primary',
							bgcolor: isSelected ? 'surface.badge' : 'transparent',
							'&:focus-visible': { outline: '3px solid', outlineColor: 'primary.light' },
						}}
					>
						<Box
							component="span"
							sx={{ width: 48, flex: 'none', textAlign: 'left', color: isSelected ? 'inherit' : 'text.secondary' }}
						>
							{weekday(weekdayOf(date))} {Number(date.slice(8))}
						</Box>
						{status === 'WORKED' ? (
							<Box
								component="span"
								sx={{
									position: 'relative',
									flex: 1,
									height: 14,
									borderRadius: '5px',
									bgcolor: 'surface.soft',
									overflow: 'hidden',
								}}
							>
								{parts.map(({ kind, from: start, to: end }) => (
									<Box
										key={`${kind}${start}`}
										component="span"
										sx={{
											position: 'absolute',
											insetBlock: 0,
											left: at(start),
											width: `${((end - start) / (to - from)) * 100}%`,
											bgcolor: `work.${kind}`,
											borderLeft: kind === 'regular' || kind === 'holiday' ? 0 : '2px solid',
											borderColor: 'background.default',
										}}
									/>
								))}
							</Box>
						) : (
							<Box component="span" sx={{ flex: 1, textAlign: 'left', color: 'text.secondary', fontSize: 13 }}>
								{t(`statuses.${status}`)}
							</Box>
						)}
						<Box component="span" sx={{ width: 32, flex: 'none', textAlign: 'right' }}>
							{status !== 'WORKED' ? '' : parts.length ? hoursOf(minutes) : '…'}
						</Box>
					</Box>
				);
			})}
		</Box>
	);
};

const Calendar = ({
	month,
	days,
	selected,
	onSelect,
}: {
	month: MonthString;
	days: Day[];
	selected: DateString | null;
	onSelect: (date: DateString) => void;
}) => {
	const t = useTranslations('log');
	const weekday = useTranslations('weekday');
	const { duration } = useFormat();
	const today = useToday();
	return (
		<Box component="table" sx={{ width: '100%', px: 2, borderSpacing: 4, tableLayout: 'fixed' }}>
			<thead>
				<tr>
					{(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const).map((day) => (
						<Box key={day} component="th" scope="col" sx={{ fontSize: 13, fontWeight: 500, color: 'text.secondary' }}>
							{weekday(day)}
						</Box>
					))}
				</tr>
			</thead>
			<tbody>
				{getWeeks(firstDay(month), lastDay(month)).map((week, i) => (
					// The rows never change their places.
					// oxlint-disable-next-line react/no-array-index-key
					<tr key={i}>
						{week.map((date, j) => {
							// oxlint-disable-next-line react/no-array-index-key
							if (!date) return <td key={j} aria-hidden />;
							const day = days.find((item) => item.date === date);
							const status = day?.logs[0].workStatus;
							const text = !day ? '' : status === 'WORKED' ? hoursOf(day.minutes) : '–';
							return (
								<Box key={date} component="td" sx={{ p: 0 }}>
									<Box
										component="button"
										type="button"
										disabled={date > today}
										aria-pressed={date === selected}
										aria-label={`${Number(date.slice(8))}${day ? `, ${status === 'WORKED' ? duration(day.minutes) : t(`statuses.${status!}`)}` : ''}`}
										onClick={() => onSelect(date)}
										sx={{
											width: '100%',
											height: 54,
											border: 0,
											borderRadius: '10px',
											font: 'inherit',
											cursor: 'pointer',
											color: 'text.primary',
											bgcolor: date === selected ? 'surface.badge' : day ? 'surface.soft' : 'transparent',
											display: 'flex',
											flexDirection: 'column',
											alignItems: 'center',
											justifyContent: 'center',
											'&:disabled': { color: 'text.secondary', opacity: 0.5, cursor: 'default' },
											'&:focus-visible': { outline: '3px solid', outlineColor: 'primary.light' },
										}}
									>
										<Box component="span" sx={{ fontSize: 12, color: 'text.secondary' }}>
											{Number(date.slice(8))}
										</Box>
										<Box component="span" sx={{ fontWeight: 700, minHeight: 20, fontSize: 15 }}>
											{text}
										</Box>
										<Box component="span" sx={{ display: 'flex', gap: '3px', height: 5 }}>
											{[...new Set(day?.parts.map(({ kind }) => kind))].map((kind) => (
												<Box
													key={kind}
													component="span"
													sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: `work.${kind}` }}
												/>
											))}
										</Box>
									</Box>
								</Box>
							);
						})}
					</tr>
				))}
			</tbody>
		</Box>
	);
};

const timesOf = (log: Pick<WorkLogFieldsFragment, 'workStartAt' | 'workEndAt'>, open: string) =>
	log.workStartAt ? `${toKstTime(log.workStartAt)}–${log.workEndAt ? toKstTime(log.workEndAt) : open}` : '–';

const Record = ({
	log,
	onEdit,
	onRemove,
}: {
	log: WorkLogFieldsFragment;
	onEdit: () => void;
	onRemove: () => void;
}) => {
	const t = useTranslations('log');
	const common = useTranslations('common');
	const { duration, date } = useFormat();
	const { workStatus, workBreakMinutes, workHistory, workMemo, workDayType, workSource } = log;
	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
			{workStatus === 'WORKED' ? (
				<>
					<Row label={t('inOut')}>{timesOf(log, t('open'))}</Row>
					<Row label={t('break')}>{workBreakMinutes ? duration(workBreakMinutes) : t('noBreak')}</Row>
				</>
			) : (
				<Row label={t('status')}>{t(`statuses.${workStatus}`)}</Row>
			)}
			<Row label={t('dayType')}>{t(`type.${workDayType}`)}</Row>
			{workMemo && <Row label={t('memo')}>{workMemo}</Row>}
			<Typography variant="body2" sx={{ color: 'text.secondary' }}>
				{t(workSource === 'CLOCK' ? 'clock' : 'manual')}
			</Typography>
			{workHistory.length > 0 && (
				<Accordion disableGutters elevation={0} sx={{ bgcolor: 'transparent', '&::before': { display: 'none' } }}>
					<AccordionSummary expandIcon={<Icon name="down" size={18} />} sx={{ px: 0, color: 'text.secondary' }}>
						{t('history', { n: workHistory.length })}
					</AccordionSummary>
					<AccordionDetails sx={{ px: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
						{workHistory.map((old) => (
							<Row
								key={old.changedAt}
								label={t('historyText', { when: `${date(toKstDate(old.changedAt))} ${toKstTime(old.changedAt)}` })}
							>
								{old.workStatus === 'WORKED' ? timesOf(old, t('open')) : t(`statuses.${old.workStatus}`)}
							</Row>
						))}
					</AccordionDetails>
				</Accordion>
			)}
			<Box sx={{ display: 'flex', gap: 1.25 }}>
				<Button size="small" variant="soft" onClick={onRemove} sx={{ flex: 1 }}>
					{common('remove')}
				</Button>
				<Button size="small" variant="soft" onClick={onEdit} sx={{ flex: 1 }}>
					{common('edit')}
				</Button>
			</Box>
		</Box>
	);
};

interface StartProps {
	startMonth?: MonthString;
	addOn?: DateString;
	editId?: string;
}

const Month = ({ workplace, startMonth, addOn, editId }: StartProps & { workplace: WorkplaceFieldsFragment }) => {
	const t = useTranslations('log');
	const common = useTranslations('common');
	const hours = useTranslations('hours');
	const weekday = useTranslations('weekday');
	const { month: monthName, duration } = useFormat();
	const today = useToday();
	const [month, setMonth] = useState(startMonth ?? monthOf(addOn ?? today));
	const [view, setView] = useState<'bars' | 'calendar'>('bars');
	const [chosen, setChosen] = useState<DateString | null>(addOn ?? null);
	/** The id of a record, or a day for a new one. */
	const [editing, setEditing] = useState<string | null>(editId ?? addOn ?? null);
	const [removing, setRemoving] = useState<string | null>(null);
	const { error, refetch, totals, days } = useMonth(workplace._id, month);
	const [remove, removal] = useMutation(REMOVE_WORK_LOG, {
		refetchQueries: [GET_WORK_LOGS, GET_WORK_LOG_SUMMARY],
		awaitRefetchQueries: true,
	});

	const go = (count: number) => {
		setMonth(addMonths(month, count));
		setChosen(null);
	};
	const header = (
		<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5 }}>
			<IconButton aria-label={common('prevMonth')} onClick={() => go(-1)}>
				<Icon name="left" />
			</IconButton>
			<Typography variant="h1" sx={{ fontSize: 18 }}>
				{monthName(month)}
			</Typography>
			<IconButton aria-label={common('nextMonth')} disabled={month >= monthOf(today)} onClick={() => go(1)}>
				<Icon name="right" />
			</IconButton>
		</Box>
	);
	if (!totals || !days) {
		return (
			<>
				{header}
				{error ? <ErrorNote error={error} onRetry={refetch} /> : <Loading />}
			</>
		);
	}

	const selected = chosen ?? days.at(-1)?.date ?? null;
	const day = days.find(({ date }) => date === selected);
	const editedLog = days.flatMap(({ logs }) => logs).find(({ _id }) => _id === editing);
	const newDate = month === monthOf(today) ? today : firstDay(month);
	const legend = (
		[
			['regular', totals.regularMinutes],
			['overtime', totals.overtimeMinutes],
			['holiday', totals.holidayMinutes],
			['night', totals.nightMinutes],
		] as const
	).filter(([kind, minutes]) => kind === 'regular' || minutes > 0);

	return (
		<Box sx={{ display: 'grid', gridTemplateColumns: { md: '3fr 2fr' }, gap: { md: 4 }, alignItems: 'start' }}>
			<Box>
				{header}
				<Section sx={{ pt: 1.5, pb: 2.5 }}>
					<Typography sx={{ fontSize: 44, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.04em' }}>
						{duration(totals.workedMinutes)}
					</Typography>
					<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px' }}>
						{legend.map(([kind, minutes]) => (
							<Box
								key={kind}
								component="span"
								sx={{ display: 'flex', alignItems: 'center', gap: 0.875, fontSize: 15, color: 'text.secondary' }}
							>
								<Mark color={`work.${kind}`} />
								{hours(kind)}
								<Box component="strong" sx={{ color: 'text.primary', fontWeight: 700 }}>
									{hoursOf(minutes)}
								</Box>
							</Box>
						))}
					</Box>
					{totals.needsWorkplaceSize && <Note>{t('needsSize')}</Note>}
					<Choice
						ariaLabel={t('view')}
						value={view}
						onChange={setView}
						options={[
							{ value: 'bars', label: t('bars') },
							{ value: 'calendar', label: t('calendar') },
						]}
					/>
				</Section>
				{view === 'calendar' ? (
					<Calendar month={month} days={days} selected={selected} onSelect={setChosen} />
				) : days.length ? (
					<Bars days={days} selected={selected} onSelect={setChosen} />
				) : (
					<Typography sx={{ px: 3, color: 'text.secondary' }}>{t('empty')}</Typography>
				)}
			</Box>
			<Section
				divided
				title={
					selected && (
						<>
							{t('day', { d: Number(selected.slice(8)), weekday: weekday(weekdayOf(selected)) })}
							{day && day.minutes > 0 && ` · ${duration(day.minutes)}`}
						</>
					)
				}
				sx={{ mt: 3, gap: 2 }}
			>
				{day?.split && (
					<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
						{day.split.overtimeMinutes > 0 && (
							<Row mark="work.overtime" label={hours('overtime')}>
								{duration(day.split.overtimeMinutes)}
							</Row>
						)}
						{day.split.holidayMinutes > 0 && (
							<Row mark="work.holiday" label={hours('holiday')}>
								{duration(day.split.holidayMinutes)}
							</Row>
						)}
						{day.split.nightMinutes > 0 && (
							<Row mark="work.night" label={hours('nightIncluded')}>
								{duration(day.split.nightMinutes)}
							</Row>
						)}
					</Box>
				)}
				{day?.logs.map((log) => (
					<Record key={log._id} log={log} onEdit={() => setEditing(log._id)} onRemove={() => setRemoving(log._id)} />
				))}
				{selected && !day && <Typography sx={{ color: 'text.secondary' }}>{t('noRecord')}</Typography>}
				<ErrorNote error={removal.error} />
				<Button variant="contained" onClick={() => setEditing(selected && !day ? selected : newDate)}>
					{t('add')}
				</Button>
			</Section>
			{editing && (editedLog || editing.includes('-')) && (
				<WorkLogEditor
					key={editing}
					workplace={workplace}
					log={editedLog}
					date={editing}
					onClose={() => setEditing(null)}
					onSaved={(date) => {
						setEditing(null);
						setMonth(monthOf(date));
						setChosen(date);
					}}
				/>
			)}
			<ConfirmDialog
				isOpen={removing !== null}
				text={t('removeAsk')}
				action={common('remove')}
				isBusy={removal.loading}
				onClose={() => setRemoving(null)}
				onConfirm={() => {
					if (removing) {
						void remove({ variables: { workLogId: removing } })
							.catch(() => undefined)
							.finally(() => setRemoving(null));
					}
				}}
			/>
		</Box>
	);
};

export const WorkLogs = (start: StartProps) => {
	const dash = useTranslations('dash');
	const places = useWorkplace();
	const { workplace, isLoading, error, refetch } = places;
	if (isLoading) return <Loading />;
	return (
		<Page wide>
			{error && <ErrorNote error={error} onRetry={refetch} />}
			{!error && !workplace && (
				<Empty
					title={dash('emptyTitle')}
					text={dash('emptyText')}
					href="/my/workplaces/new"
					action={dash('addWorkplace')}
				/>
			)}
			<WorkplacePicker {...places} />
			{workplace && <Month key={workplace._id} workplace={workplace} {...start} />}
		</Page>
	);
};
