import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { WorkLog } from './../src/libs/dto/work-log/work-log.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, startApi, WORKPLACE_INPUT } from './api.js';

const SUMMARY = `query ($input: WorkLogSummaryInput!) { getWorkLogSummary(input: $input) {
	month workedMinutes regularMinutes overtimeMinutes holidayMinutes nightMinutes
	workedDays absentDays paidLeaveDays employerClosedDays openShifts needsWorkplaceSize
} }`;
const CREATE_WORKPLACE = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;
const UPDATE_WORKPLACE = `mutation ($input: WorkplaceUpdate!) { updateWorkplace(input: $input) { _id } }`;
const CREATE = `mutation ($input: WorkLogInput!) { createWorkLog(input: $input) { _id } }`;
const UPDATE = `mutation ($input: WorkLogUpdate!) { updateWorkLog(input: $input) { _id } }`;
const REMOVE = `mutation ($id: String!) { removeWorkLog(workLogId: $id) { _id } }`;

const EMPTY = {
	workedMinutes: 0,
	regularMinutes: 0,
	overtimeMinutes: 0,
	holidayMinutes: 0,
	nightMinutes: 0,
	workedDays: 0,
	absentDays: 0,
	paidLeaveDays: 0,
	employerClosedDays: 0,
	openShifts: 0,
	needsWorkplaceSize: false,
};

describe('monthly summary (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let count = 0;

	const newWorker = async (extra: object = {}) => {
		const { accessToken: token } = await api.signup(`summary${++count}`);
		const input = { ...WORKPLACE_INPUT, workplaceSize: 'FROM_5_TO_29', ...extra };
		const workplaceId = (await api.gql(CREATE_WORKPLACE, { input }, token)).data?.createWorkplace._id as string;
		/** `end` is on the next day when it is not after `start`. */
		const work = async (workDate: string, start = '09:00', end = '18:00', more: object = {}): Promise<string> => {
			const next = new Date(Date.parse(workDate) + (end > start ? 0 : 86_400_000)).toISOString().slice(0, 10);
			const times = { workStartAt: `${workDate}T${start}:00+09:00`, workEndAt: `${next}T${end}:00+09:00` };
			const values = { workplaceId, workDate, workStatus: 'WORKED', ...times, ...more };
			const { data, errors } = await api.gql(CREATE, { input: values }, token);
			if (!data) throw new Error(JSON.stringify(errors));
			return data.createWorkLog._id;
		};
		const get = (month: string, as: string | undefined = token) =>
			api.gql(SUMMARY, { input: { workplaceId, month } }, as);
		return { token, workplaceId, work, get, month: async (m: string) => (await get(m)).data?.getWorkLogSummary };
	};

	beforeAll(async () => {
		api = await startApi();
	});
	afterAll(() => api.app.close());

	it('is all zero for a month without records', async () => {
		const worker = await newWorker();
		expect(await worker.month('2026-03')).toEqual({ month: '2026-03', ...EMPTY });
	});

	it('splits months at midnight in Korea, not in UTC', async () => {
		const worker = await newWorker();
		// 1 April 00:30 in Korea is still 31 March in UTC.
		await worker.work('2026-04-01', '00:30', '03:30');
		// Starts on 30 April in Korea and ends in May.
		await worker.work('2026-04-30', '22:00', '06:00', { workBreakMinutes: 0 });
		expect(await worker.month('2026-03')).toMatchObject(EMPTY);
		expect(await worker.month('2026-04')).toMatchObject({ workedMinutes: 660, nightMinutes: 660, workedDays: 2 });
		expect(await worker.month('2026-05')).toMatchObject(EMPTY);
	});

	it('counts a week over the month end once, with the right overtime', async () => {
		const worker = await newWorker();
		for (const day of ['2026-03-30', '2026-03-31', '2026-04-01', '2026-04-02', '2026-04-03', '2026-04-04']) {
			await worker.work(day);
		}
		expect(await worker.month('2026-03')).toMatchObject({ regularMinutes: 960, overtimeMinutes: 0 });
		expect(await worker.month('2026-04')).toMatchObject({
			workedMinutes: 1920,
			regularMinutes: 1440,
			overtimeMinutes: 480,
			workedDays: 4,
		});
	});

	it('follows corrections and removals', async () => {
		const worker = await newWorker();
		const first = await worker.work('2026-03-02');
		const second = await worker.work('2026-03-03');
		await api.gql(UPDATE, { input: { _id: first, workEndAt: '2026-03-02T20:00:00+09:00' } }, worker.token);
		await api.gql(REMOVE, { id: second }, worker.token);
		expect(await worker.month('2026-03')).toMatchObject({ workedMinutes: 600, overtimeMinutes: 120, workedDays: 1 });
	});

	it('uses the number of employees on the day of the holiday', async () => {
		const worker = await newWorker({ workplaceSize: 'UNDER_5' });
		for (const day of ['2026-03-02', '2026-05-05']) {
			await worker.work(day, '09:00', '18:00', { workDayType: 'PUBLIC_HOLIDAY' });
		}
		const change = { _id: worker.workplaceId, workplaceSize: 'FROM_5_TO_29', workplaceSizeChangedAt: '2026-04-01' };
		await api.gql(UPDATE_WORKPLACE, { input: change }, worker.token);
		expect(await worker.month('2026-03')).toMatchObject({ regularMinutes: 480, holidayMinutes: 0 });
		expect(await worker.month('2026-05')).toMatchObject({ regularMinutes: 0, holidayMinutes: 480 });
	});

	it('names the day when saved records contradict each other', async () => {
		const worker = await newWorker();
		const id = await worker.work('2026-03-02', '09:00', '12:00');
		await worker.work('2026-03-02', '13:00', '18:00');
		// Not possible through the API, except for two different requests in the same instant.
		const logs = api.app.get<Model<WorkLog>>(getModelToken('WorkLog'));
		await logs.updateOne({ _id: id }, { workEndAt: new Date('2026-03-02T14:00:00+09:00') });
		const result = await worker.get('2026-03');
		expect(codeOf(result)).toBe('CONFLICT');
		expect(result.errors?.[0].message).toContain('2026-03-02');
	});

	it.each(['2026-13', '2026-00', '2026-3', '2026-03-01', ''])('refuses the month "%s"', async (month) => {
		const worker = await newWorker();
		expect(codeOf(await worker.get(month))).toBe('BAD_REQUEST');
	});

	it('is open to the owner only', async () => {
		const [worker, other] = [await newWorker(), await newWorker()];
		expect(codeOf(await worker.get('2026-03', other.token))).toBe('NOT_FOUND');
		expect(codeOf(await api.gql(SUMMARY, { input: { workplaceId: worker.workplaceId, month: '2026-03' } }))).toBe(
			'UNAUTHENTICATED',
		);
		for (const type of [MemberType.AGENT, MemberType.ADMIN]) {
			const { accessToken } = await api.signup(`summary_${type}`, type);
			expect(codeOf(await worker.get('2026-03', accessToken))).toBe('FORBIDDEN');
		}
	});
});
