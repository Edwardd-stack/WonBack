import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { WorkLog } from './../src/libs/dto/work-log/work-log.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, type GqlResult, startApi, WORKPLACE_INPUT } from './api.js';

const VALUES = `workDate workStatus workStartAt workEndAt workBreakMinutes workDayType workMemo`;
const LOG = `_id ${VALUES} workSource workHistory { changedAt ${VALUES} }`;
const CLOCK_IN = `mutation ($id: String!) { clockIn(workplaceId: $id) { ${LOG} } }`;
const CLOCK_OUT = `mutation ($id: String!) { clockOut(workLogId: $id) { ${LOG} } }`;
const CREATE = `mutation ($input: WorkLogInput!) { createWorkLog(input: $input) { ${LOG} } }`;
const UPDATE = `mutation ($input: WorkLogUpdate!) { updateWorkLog(input: $input) { ${LOG} } }`;
const REMOVE = `mutation ($id: String!) { removeWorkLog(workLogId: $id) { _id } }`;
const LIST = `query ($input: WorkLogsInquiry!) { getWorkLogs(input: $input) { list { ${LOG} } metaCounter { total } } }`;
const CREATE_WORKPLACE = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;

/** Korean wall clock on 2 March 2026 (Monday), or on another day. */
const kst = (time: string, day = '2026-03-02') => `${day}T${time}:00+09:00`;
const utc = (time: string, day?: string) => new Date(kst(time, day)).toISOString();
const shift = (start: string, end: string, day = '2026-03-02') => ({
	workDate: day,
	workStatus: 'WORKED',
	workStartAt: kst(start, day),
	workEndAt: kst(end, day),
});
const messageOf = (result: GqlResult) => result.errors?.[0]?.message;

describe('manual work logs (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let logs: Model<WorkLog>;
	let count = 0;

	const newWorker = async (extra: object = {}) => {
		const { accessToken: token } = await api.signup(`manual${++count}`);
		const { data } = await api.gql(CREATE_WORKPLACE, { input: { ...WORKPLACE_INPUT, ...extra } }, token);
		const workplaceId = data?.createWorkplace._id as string;
		const create = (input: object) => api.gql(CREATE, { input: { workplaceId, ...input } }, token);
		const update = (_id: string, input: object) => api.gql(UPDATE, { input: { _id, ...input } }, token);
		return {
			token,
			workplaceId,
			create,
			created: async (input: object) => (await create(input)).data?.createWorkLog,
			update,
			updated: async (_id: string, input: object) => (await update(_id, input)).data?.updateWorkLog,
			clockIn: async () => (await api.gql(CLOCK_IN, { id: workplaceId }, token)).data?.clockIn,
			clockOut: (id: string) => api.gql(CLOCK_OUT, { id }, token),
			remove: (id: string) => api.gql(REMOVE, { id }, token),
			list: async (search: object = {}, page: object = {}) =>
				(await api.gql(LIST, { input: { page: 1, limit: 50, search: { workplaceId, ...search }, ...page } }, token))
					.data?.getWorkLogs,
		};
	};
	const setTime = (time: string, day?: string) => vi.setSystemTime(new Date(kst(time, day)));

	beforeAll(async () => {
		api = await startApi();
		logs = api.app.get<Model<WorkLog>>(getModelToken('WorkLog'));
	});
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'] });
		setTime('20:00', '2026-03-10');
	});
	afterEach(() => vi.useRealTimers());
	afterAll(() => api.app.close());

	describe('create', () => {
		it('is marked as entered by hand and takes the usual break and day type', async () => {
			const worker = await newWorker();
			expect(await worker.created(shift('09:00', '18:00'))).toEqual({
				_id: expect.any(String),
				workDate: '2026-03-02',
				workStatus: 'WORKED',
				workStartAt: utc('09:00'),
				workEndAt: utc('18:00'),
				workBreakMinutes: 60,
				workDayType: 'WORKDAY',
				workMemo: null,
				workSource: 'MANUAL',
				workHistory: [],
			});
		});

		it('records a day without work', async () => {
			const worker = await newWorker();
			const day = await worker.created({ workDate: '2026-03-03', workStatus: 'PAID_LEAVE', workMemo: 'Leave' });
			expect(day).toMatchObject({ workStartAt: null, workEndAt: null, workBreakMinutes: 0, workMemo: 'Leave' });
		});

		it.each([
			['a missing end', { workEndAt: undefined }],
			['a time without an offset', { workStartAt: '2026-03-02T09:00:00' }],
			['a time that does not exist', { workStartAt: '2026-03-02T25:00:00+09:00' }],
			['another day than the shift starts on', { workDate: '2026-03-03' }],
			['an end before the start', { workEndAt: kst('08:00') }],
			['more than 24 hours', { workEndAt: kst('09:01', '2026-03-03') }],
			['a break as long as the shift', { workBreakMinutes: 540 }],
			['a negative break', { workBreakMinutes: -1 }],
			['the future', shift('19:00', '20:01', '2026-03-10')],
			['a day before the first one', shift('09:00', '18:00', '2026-01-04')],
			['shift times on a day of absence', { workStatus: 'ABSENT' }],
		])('refuses %s', async (_, extra) => {
			const worker = await newWorker();
			expect(codeOf(await worker.create({ ...shift('09:00', '18:00'), ...extra }))).toBe('BAD_REQUEST');
			expect((await worker.list()).list).toEqual([]);
		});

		it('refuses a future day without work', async () => {
			const worker = await newWorker();
			expect(codeOf(await worker.create({ workDate: '2026-03-11', workStatus: 'PAID_LEAVE' }))).toBe('BAD_REQUEST');
		});

		it('refuses overlapping shifts and accepts shifts that touch', async () => {
			const worker = await newWorker();
			await worker.create(shift('09:00', '13:00'));
			for (const [start, end] of [
				['09:00', '13:00'],
				['08:00', '09:01'],
				['12:59', '15:00'],
				['10:00', '11:00'],
				['08:00', '14:00'],
			]) {
				expect(codeOf(await worker.create(shift(start, end)))).toBe('CONFLICT');
			}
			expect(await worker.created(shift('13:00', '18:00'))).toBeTruthy();
			// A night shift reaches into the next day.
			await worker.create({ ...shift('22:00', '23:00'), workEndAt: kst('06:00', '2026-03-03') });
			expect(codeOf(await worker.create(shift('05:00', '12:00', '2026-03-03')))).toBe('CONFLICT');
		});

		it('saves one record when the button is pressed twice', async () => {
			const worker = await newWorker();
			for (const input of [shift('09:00', '18:00'), { workDate: '2026-03-03', workStatus: 'ABSENT' }]) {
				const results = await Promise.all(Array.from({ length: 10 }, () => worker.create(input)));
				expect(results.filter(({ data }) => data)).toHaveLength(1);
				expect(results.filter((result) => codeOf(result) === 'CONFLICT')).toHaveLength(9);
			}
		});

		it('keeps shifts and days without work apart', async () => {
			const worker = await newWorker();
			await worker.create(shift('09:00', '18:00'));
			expect(codeOf(await worker.create({ workDate: '2026-03-02', workStatus: 'ABSENT' }))).toBe('CONFLICT');
			await worker.create({ workDate: '2026-03-10', workStatus: 'ABSENT' });
			expect(codeOf(await worker.create(shift('09:00', '18:00', '2026-03-10')))).toBe('CONFLICT');
			expect(await worker.clockIn()).toBeUndefined();
		});
	});

	describe('update', () => {
		it('keeps every earlier version, oldest first', async () => {
			const worker = await newWorker();
			const { _id, workHistory: _, workSource, ...original } = await worker.created(shift('09:00', '18:00'));
			setTime('20:05', '2026-03-10');
			await worker.update(_id, { workEndAt: kst('20:00') });
			setTime('20:10', '2026-03-10');
			const last = await worker.updated(_id, { workBreakMinutes: 30, workMemo: 'Short lunch' });

			const second = { ...original, workEndAt: utc('20:00') };
			expect(last).toEqual({
				...second,
				_id,
				workSource,
				workBreakMinutes: 30,
				workMemo: 'Short lunch',
				workHistory: [
					{ ...original, changedAt: utc('20:05', '2026-03-10') },
					{ ...second, changedAt: utc('20:10', '2026-03-10') },
				],
			});
		});

		it('adds no history when nothing changes', async () => {
			const worker = await newWorker();
			const log = await worker.created(shift('09:00', '18:00'));
			expect(await worker.updated(log._id, { workEndAt: kst('18:00'), workDayType: 'WORKDAY' })).toEqual(log);
		});

		it('adds no history when the update is refused', async () => {
			const worker = await newWorker();
			const log = await worker.created(shift('09:00', '18:00'));
			await worker.create(shift('19:00', '21:00'));
			expect(codeOf(await worker.update(log._id, { workEndAt: kst('19:30') }))).toBe('CONFLICT');
			expect(codeOf(await worker.update(log._id, { workEndAt: null }))).toBe('BAD_REQUEST');
			expect(codeOf(await worker.update(log._id, { workEndAt: kst('09:30') }))).toBe('BAD_REQUEST');
			expect((await worker.list()).list).toContainEqual(log);
		});

		it('closes a forgotten shift, stays a clock record and shows the correction', async () => {
			const worker = await newWorker();
			setTime('09:00', '2026-03-05');
			const open = await worker.clockIn();
			setTime('09:30', '2026-03-10');
			expect(codeOf(await worker.clockOut(open._id))).toBe('BAD_REQUEST');

			const closed = await worker.updated(open._id, { workEndAt: kst('18:00', '2026-03-05') });
			expect(closed).toMatchObject({
				workSource: 'CLOCK',
				workEndAt: utc('18:00', '2026-03-05'),
				workBreakMinutes: 60,
				workHistory: [{ workStartAt: utc('09:00', '2026-03-05'), workEndAt: null }],
			});
			expect(await worker.clockIn()).toBeTruthy();
		});

		it('can correct the start of a shift that stays open', async () => {
			const worker = await newWorker();
			const open = await worker.clockIn();
			const corrected = await worker.updated(open._id, { workStartAt: kst('18:00', '2026-03-10') });
			expect(corrected).toMatchObject({ workStartAt: utc('18:00', '2026-03-10'), workEndAt: null });
			setTime('23:00', '2026-03-10');
			expect((await worker.clockOut(open._id)).data?.clockOut.workEndAt).toBe(utc('23:00', '2026-03-10'));
		});

		it('turns a shift into a day without work and back', async () => {
			const worker = await newWorker();
			const { _id } = await worker.created(shift('09:00', '18:00'));
			expect(await worker.updated(_id, { workStatus: 'ABSENT' })).toMatchObject({
				workStartAt: null,
				workEndAt: null,
				workBreakMinutes: 0,
				workHistory: [{ workStatus: 'WORKED', workStartAt: utc('09:00') }],
			});
			expect(codeOf(await worker.update(_id, { workStatus: 'WORKED' }))).toBe('BAD_REQUEST');
			expect(await worker.updated(_id, shift('10:00', '19:00'))).toMatchObject({ workBreakMinutes: 60 });
		});

		it('moves a shift to another day with the type of that day', async () => {
			const worker = await newWorker();
			const { _id } = await worker.created(shift('09:00', '18:00'));
			const { workStartAt, workEndAt } = shift('09:00', '18:00', '2026-03-07');
			expect(await worker.updated(_id, { workStartAt, workEndAt })).toMatchObject({
				workDate: '2026-03-07',
				workDayType: 'OFF_DAY',
				workHistory: [{ workDate: '2026-03-02', workDayType: 'WORKDAY' }],
			});
		});

		it('changes the day type for every shift of the day, each with its history', async () => {
			const worker = await newWorker();
			const first = await worker.created(shift('09:00', '12:00'));
			const second = await worker.created(shift('13:00', '18:00'));
			await worker.create(shift('09:00', '18:00', '2026-03-03'));
			await worker.update(second._id, { workDayType: 'PUBLIC_HOLIDAY' });

			const { list } = await worker.list({}, { direction: 'ASC' });
			expect(list.map((log: any) => [log.workDayType, log.workHistory.length])).toEqual([
				['PUBLIC_HOLIDAY', 1],
				['PUBLIC_HOLIDAY', 1],
				['WORKDAY', 0],
			]);
			expect(list[0]).toMatchObject({ _id: first._id, workHistory: [{ workDayType: 'WORKDAY' }] });
		});

		it('does not lose a clock-out that happens at the same time', async () => {
			const worker = await newWorker();
			setTime('09:00', '2026-03-10');
			const open = await worker.clockIn();
			setTime('18:00', '2026-03-10');
			const update = logs.findOneAndUpdate.bind(logs) as (...args: any[]) => any;
			const spy = vi.spyOn(logs, 'findOneAndUpdate').mockImplementationOnce(((...args: any[]) => ({
				lean: () => ({
					exec: async () => {
						expect((await worker.clockOut(open._id)).data).toBeTruthy();
						return await update(...args)
							.lean()
							.exec();
					},
				}),
			})) as any);
			const result = await worker.update(open._id, { workEndAt: kst('17:00', '2026-03-10') });
			spy.mockRestore();
			expect(messageOf(result)).toMatch(/changed meanwhile/);
			expect((await worker.list()).list[0]).toMatchObject({
				workEndAt: utc('18:00', '2026-03-10'),
				workHistory: [],
			});
		});
	});

	it('hides a removed record, keeps it in the database and frees the day', async () => {
		const worker = await newWorker();
		const { _id } = await worker.created(shift('09:00', '18:00'));
		expect((await worker.remove(_id)).data?.removeWorkLog._id).toBe(_id);
		expect((await worker.list()).list).toEqual([]);
		expect(codeOf(await worker.remove(_id))).toBe('NOT_FOUND');
		expect(codeOf(await worker.update(_id, { workMemo: 'x' }))).toBe('NOT_FOUND');
		expect((await logs.findById(_id).lean())?.deletedAt).toBeInstanceOf(Date);
		expect(await worker.created(shift('09:00', '18:00'))).toBeTruthy();
	});

	it('removes a shift that was opened by mistake', async () => {
		const worker = await newWorker();
		await worker.remove((await worker.clockIn())._id);
		expect(await worker.clockIn()).toBeTruthy();
	});

	it('lists by period, page and direction', async () => {
		const worker = await newWorker();
		for (const day of ['2026-03-04', '2026-03-02', '2026-03-03', '2026-03-05']) {
			await worker.create(shift('09:00', '18:00', day));
		}
		const dates = (result: any) => result.list.map(({ workDate }: any) => workDate);
		expect(dates(await worker.list())).toEqual(['2026-03-05', '2026-03-04', '2026-03-03', '2026-03-02']);
		const period = await worker.list({ from: '2026-03-03', to: '2026-03-05' }, { limit: 2, direction: 'ASC' });
		expect(dates(period)).toEqual(['2026-03-03', '2026-03-04']);
		expect(period.metaCounter).toEqual([{ total: 3 }]);
	});

	it('is open to the owner only', async () => {
		const [worker, other] = [await newWorker(), await newWorker()];
		const log = await worker.created(shift('09:00', '18:00'));
		const { workplaceId } = worker;
		const calls = (token?: string) => [
			api.gql(CREATE, { input: { workplaceId, ...shift('09:00', '18:00', '2026-03-03') } }, token),
			api.gql(UPDATE, { input: { _id: log._id, workMemo: 'x' } }, token),
			api.gql(REMOVE, { id: log._id }, token),
			api.gql(LIST, { input: { page: 1, limit: 1, search: { workplaceId } } }, token),
		];
		const codes = async (token?: string) => [...new Set((await Promise.all(calls(token))).map(codeOf))];
		expect(await codes(other.token)).toEqual(['NOT_FOUND']);
		expect(await codes()).toEqual(['UNAUTHENTICATED']);
		expect(await codes((await api.signup('manual_admin', MemberType.ADMIN)).accessToken)).toEqual(['FORBIDDEN']);
		// A specialist may read logs, but only through a case with the consent of the worker.
		const agent = await api.signup('manual_agent', MemberType.AGENT);
		expect((await Promise.all(calls(agent.accessToken))).map(codeOf)).toEqual([
			'FORBIDDEN',
			'FORBIDDEN',
			'FORBIDDEN',
			'NOT_FOUND',
		]);
		expect((await worker.list()).list).toEqual([log]);
	});
});
