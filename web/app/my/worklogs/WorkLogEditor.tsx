'use client';
import { useState, type FormEvent } from 'react';
import { useMutation } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import { CREATE_WORK_LOG, UPDATE_WORK_LOG } from '@/apollo/user/mutation';
import { GET_WORK_LOG_SUMMARY, GET_WORK_LOGS } from '@/apollo/user/query';
import type { WorkDayType, WorkLogFieldsFragment, WorkplaceFieldsFragment, WorkStatus } from '@/gql/graphql';
import { Choice, Field, NumberField, SelectField } from '@/libs/components/fields';
import { ErrorNote, Note } from '@/libs/components/ui';
import { shiftInstants, toKstTime, weekdayOf, type DateString } from '@/libs/date';
import { useToday } from '@/libs/hooks/useToday';

const STATUSES: WorkStatus[] = ['WORKED', 'PAID_LEAVE', 'EMPLOYER_CLOSED', 'ABSENT'];
const DAY_TYPES: WorkDayType[] = ['WORKDAY', 'PUBLIC_HOLIDAY', 'WEEKLY_HOLIDAY', 'OFF_DAY'];

/** What the agreed week says about this day. Public holidays are chosen by the worker. */
const usualDayType = ({ workDays, weeklyHolidayDay }: WorkplaceFieldsFragment, date: DateString): WorkDayType => {
	const weekday = weekdayOf(date);
	if (weekday === weeklyHolidayDay) return 'WEEKLY_HOLIDAY';
	return workDays.includes(weekday) ? 'WORKDAY' : 'OFF_DAY';
};

interface Props {
	workplace: WorkplaceFieldsFragment;
	/** An existing record, or the day for a new one. */
	log?: WorkLogFieldsFragment;
	date: DateString;
	onClose: () => void;
	onSaved: (date: DateString) => void;
}

export const WorkLogEditor = ({ workplace, log, date, onClose, onSaved }: Props) => {
	const t = useTranslations('log');
	const common = useTranslations('common');
	const place = useTranslations('workplace');
	const today = useToday();
	const isPhone = useMediaQuery('(max-width: 600px)');

	const [workDate, setWorkDate] = useState(log?.workDate ?? date);
	const [workStatus, setStatus] = useState<WorkStatus>(log?.workStatus ?? 'WORKED');
	const [start, setStart] = useState(log?.workStartAt ? toKstTime(log.workStartAt) : '09:00');
	const [end, setEnd] = useState(log?.workEndAt ? toKstTime(log.workEndAt) : log ? '' : '18:00');
	const [breakMinutes, setBreak] = useState(String(log ? log.workBreakMinutes : workplace.breakMinutes));
	const [dayType, setDayType] = useState<WorkDayType | null>(log?.workDayType ?? null);
	const [memo, setMemo] = useState(log?.workMemo ?? '');

	const options = { refetchQueries: [GET_WORK_LOGS, GET_WORK_LOG_SUMMARY], awaitRefetchQueries: true };
	const [create, creating] = useMutation(CREATE_WORK_LOG, options);
	const [update, updating] = useMutation(UPDATE_WORK_LOG, options);

	const isWorked = workStatus === 'WORKED';
	const shownDayType = dayType ?? usualDayType(workplace, workDate);

	const save = async () => {
		const input = {
			workDate,
			workStatus,
			...(isWorked
				? { ...shiftInstants(workDate, start, end), workBreakMinutes: Number(breakMinutes) }
				: { workStartAt: null, workEndAt: null, workBreakMinutes: 0 }),
			workDayType: shownDayType,
			workMemo: memo.trim() || null,
		};
		if (log) await update({ variables: { input: { _id: log._id, ...input } } });
		else await create({ variables: { input: { workplaceId: workplace._id, ...input } } });
		onSaved(workDate);
	};
	const submit = (event: FormEvent) => {
		event.preventDefault();
		save().catch(() => undefined);
	};

	return (
		<Dialog open onClose={onClose} fullWidth maxWidth="xs" fullScreen={isPhone}>
			<DialogTitle sx={{ fontWeight: 800 }}>{t(log ? 'editTitle' : 'addTitle')}</DialogTitle>
			<DialogContent>
				<Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 0.5 }}>
					<Field
						label={t('date')}
						type="date"
						required
						value={workDate}
						onChange={setWorkDate}
						helperText={t('dateHelp')}
						slotProps={{ htmlInput: { min: workplace.startedAt, max: workplace.endedAt ?? today } }}
					/>
					<Choice
						label={t('status')}
						columns={2}
						value={workStatus}
						onChange={setStatus}
						options={STATUSES.map((value) => ({ value, label: t(`statuses.${value}`) }))}
					/>
					{isWorked && (
						<>
							<Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
								<Field label={t('start')} type="time" required value={start} onChange={setStart} />
								<Field label={t('end')} type="time" required value={end} onChange={setEnd} />
							</Box>
							{end !== '' && end <= start && <Note>{t('nextDay')}</Note>}
							<NumberField
								label={t('breakMinutes')}
								required
								maxLength={3}
								unit={place('minutesUnit')}
								value={breakMinutes}
								onChange={setBreak}
								helperText={t('breakHelp')}
							/>
						</>
					)}
					<SelectField
						label={t('dayType')}
						value={shownDayType}
						onChange={setDayType}
						options={DAY_TYPES.map((value) => ({ value, label: t(`type.${value}`) }))}
						helperText={t('typeHelp')}
					/>
					<Field
						label={`${t('memo')} (${common('optional')})`}
						multiline
						value={memo}
						onChange={setMemo}
						slotProps={{ htmlInput: { maxLength: 500 } }}
					/>
					<ErrorNote error={creating.error ?? updating.error} />
					<Box sx={{ display: 'flex', gap: 1.25, pb: 1 }}>
						<Button variant="soft" onClick={onClose} sx={{ flex: 1 }}>
							{common('cancel')}
						</Button>
						<Button
							type="submit"
							variant="contained"
							disabled={!workDate || creating.loading || updating.loading}
							sx={{ flex: 2 }}
						>
							{common('save')}
						</Button>
					</Box>
				</Box>
			</DialogContent>
		</Dialog>
	);
};
