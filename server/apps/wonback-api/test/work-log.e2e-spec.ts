import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { WorkLog } from './../src/libs/dto/work-log/work-log.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, startApi, WORKPLACE_INPUT } from './api.js';

const LOG = `_id workplaceId workDate workStatus workStartAt workEndAt workBreakMinutes workDayType workMemo workSource`;
const CLOCK_IN = `mutation ($id: String!) { clockIn(workplaceId: $id) { ${LOG} } }`;
const CLOCK_OUT = `mutation ($id: String!) { clockOut(workLogId: $id) { ${LOG} } }`;
const UNDO = `mutation ($id: String!) { undoClockOut(workLogId: $id) { ${LOG} } }`;
const CREATE = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;
const REMOVE = `mutation ($id: String!) { removeWorkplace(workplaceId: $id) { _id } }`;
const UNKNOWN_ID = '0'.repeat(24);

describe('clock in and out (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let logs: Model<WorkLog>;
	let count = 0;

	/** A new worker with one workplace, and the calls they can make. */
	const newWorker = async (extra: object = {}) => {
		const { accessToken: token } = await api.signup(`worker${++count}`);
		const addWorkplace = async (more: object = {}) =>
			(await api.gql(CREATE, { input: { ...WORKPLACE_INPUT, ...more } }, token)).data?.createWorkplace._id as string;
		const workplaceId = await addWorkplace(extra);
		return {
			token,
			workplaceId,
			addWorkplace,
			clockIn: (id = workplaceId) => api.gql(CLOCK_IN, { id }, token),
			clockOut: (id: string) => api.gql(CLOCK_OUT, { id }, token),
			undo: (id: string) => api.gql(UNDO, { id }, token),
			remove: () => api.gql(REMOVE, { id: workplaceId }, token),
		};
	};
	/** Korean wall clock. */
	const setTime = (time: string) => vi.setSystemTime(new Date(`${time}+09:00`));

	beforeAll(async () => {
		api = await startApi();
		logs = api.app.get<Model<WorkLog>>(getModelToken('WorkLog'));
	});
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'] });
		setTime('2026-03-02T09:00:00');
	});
	afterEach(() => vi.useRealTimers());
	afterAll(() => api.app.close());

	it('records a shift with the server time', async () => {
		const worker = await newWorker();
		const opened = (await worker.clockIn()).data?.clockIn;
		expect(opened).toEqual({
			_id: expect.any(String),
			workplaceId: worker.workplaceId,
			workDate: '2026-03-02',
			workStatus: 'WORKED',
			workStartAt: '2026-03-02T00:00:00.000Z',
			workEndAt: null,
			workBreakMinutes: 60,
			workDayType: 'WORKDAY',
			workMemo: null,
			workSource: 'CLOCK',
		});

		setTime('2026-03-02T18:00:00');
		const { data } = await worker.clockOut(opened._id);
		expect(data?.clockOut).toEqual({ ...opened, workEndAt: '2026-03-02T09:00:00.000Z' });
	});

	describe('taking back a clock-out', () => {
		it('opens the shift again as if nothing had happened', async () => {
			const worker = await newWorker();
			const opened = (await worker.clockIn()).data?.clockIn;
			// Too short for the usual break of an hour, so clocking out changes the break too.
			setTime('2026-03-02T09:30:00');
			await worker.clockOut(opened._id);
			setTime('2026-03-02T09:34:59');
			expect((await worker.undo(opened._id)).data?.undoClockOut).toEqual(opened);
			setTime('2026-03-02T18:00:00');
			expect((await worker.clockOut(opened._id)).data?.clockOut.workEndAt).toBe('2026-03-02T09:00:00.000Z');
		});

		it('is possible for 5 minutes, and not for a shift that is open', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			expect(codeOf(await worker.undo(_id))).toBe('CONFLICT');
			setTime('2026-03-02T18:00:00');
			await worker.clockOut(_id);
			setTime('2026-03-02T18:05:01');
			expect(codeOf(await worker.undo(_id))).toBe('CONFLICT');
		});

		it('is not possible after the next shift has begun, and never for someone else', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			setTime('2026-03-02T18:00:00');
			await worker.clockOut(_id);
			expect(codeOf(await (await newWorker()).undo(_id))).toBe('NOT_FOUND');
			setTime('2026-03-02T18:01:00');
			await worker.clockIn();
			expect(codeOf(await worker.undo(_id))).toBe('CONFLICT');
		});
	});

	it('keeps a night shift on the Korean day it starts on', async () => {
		const worker = await newWorker();
		setTime('2026-03-03T00:30:00');
		const early = (await worker.clockIn()).data?.clockIn;
		// 15:30 of the day before in UTC.
		expect(early.workDate).toBe('2026-03-03');
		setTime('2026-03-03T06:00:00');
		await worker.clockOut(early._id);

		setTime('2026-03-03T22:00:00');
		const night = (await worker.clockIn()).data?.clockIn;
		setTime('2026-03-04T07:00:00');
		expect((await worker.clockOut(night._id)).data?.clockOut).toMatchObject({
			workDate: '2026-03-03',
			workEndAt: '2026-03-03T22:00:00.000Z',
		});
	});

	describe('one open shift', () => {
		it('opens only one when many requests arrive together', async () => {
			const worker = await newWorker();
			const other = await worker.addWorkplace();
			const results = await Promise.all(
				Array.from({ length: 20 }, (_, index) => worker.clockIn(index % 2 ? other : worker.workplaceId)),
			);
			expect(results.filter(({ data }) => data)).toHaveLength(1);
			expect(results.filter((result) => codeOf(result) === 'CONFLICT')).toHaveLength(19);
			expect(await logs.countDocuments({ workplaceId: { $in: [worker.workplaceId, other] } })).toBe(1);
		});

		it('closes only once, and a later press does not move the end', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			setTime('2026-03-02T18:00:00');
			const results = await Promise.all(Array.from({ length: 20 }, () => worker.clockOut(_id)));
			expect(results.filter(({ data }) => data)).toHaveLength(1);
			expect(results.filter((result) => codeOf(result) === 'CONFLICT')).toHaveLength(19);

			setTime('2026-03-02T20:00:00');
			expect(codeOf(await worker.clockOut(_id))).toBe('CONFLICT');
			expect((await logs.findById(_id).lean())?.workEndAt).toEqual(new Date('2026-03-02T09:00:00Z'));
		});

		it('keeps the first end when another request closes the shift between read and write', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			const firstEnd = new Date('2026-03-02T08:59:00Z');
			const update = logs.findOneAndUpdate.bind(logs) as (...args: any[]) => any;
			const spy = vi.spyOn(logs, 'findOneAndUpdate').mockImplementationOnce(((...args: any[]) => ({
				lean: () => ({
					exec: async () => {
						await logs.updateOne({ _id }, { workEndAt: firstEnd });
						return await update(...args)
							.lean()
							.exec();
					},
				}),
			})) as any);
			setTime('2026-03-02T18:00:00');
			expect(codeOf(await worker.clockOut(_id))).toBe('CONFLICT');
			spy.mockRestore();
			expect((await logs.findById(_id).lean())?.workEndAt).toEqual(firstEnd);
		});

		it('allows the next shift after clocking out, and other workers at any time', async () => {
			const [worker, other] = [await newWorker(), await newWorker()];
			const first = (await worker.clockIn()).data?.clockIn;
			expect((await other.clockIn()).data).toBeTruthy();
			setTime('2026-03-02T12:00:00');
			await worker.clockOut(first._id);
			expect((await worker.clockIn()).data).toBeTruthy();
		});

		it('must be closed before the workplace is removed', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			expect(codeOf(await worker.remove())).toBe('CONFLICT');
			setTime('2026-03-02T18:00:00');
			await worker.clockOut(_id);
			expect((await worker.remove()).data).toBeTruthy();
			expect(codeOf(await worker.clockIn())).toBe('NOT_FOUND');
		});
	});

	describe('shift length', () => {
		it('has no break when the shift is under 4 hours', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			setTime('2026-03-02T09:50:00');
			expect((await worker.clockOut(_id)).data?.clockOut.workBreakMinutes).toBe(0);
		});

		it('refuses less than a minute and more than 24 hours, and leaves the shift open', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			expect(codeOf(await worker.clockOut(_id))).toBe('BAD_REQUEST');
			setTime('2026-03-03T09:01:00');
			expect(codeOf(await worker.clockOut(_id))).toBe('BAD_REQUEST');
			setTime('2026-03-03T09:00:00');
			expect((await worker.clockOut(_id)).data).toBeTruthy();
		});
	});

	describe('day type', () => {
		it('follows the agreed week', async () => {
			const worker = await newWorker({ weeklyHolidayDay: 'SUN' });
			setTime('2026-03-07T09:00:00');
			const saturday = (await worker.clockIn()).data?.clockIn;
			expect(saturday.workDayType).toBe('OFF_DAY');
			setTime('2026-03-07T15:00:00');
			await worker.clockOut(saturday._id);
			setTime('2026-03-08T09:00:00');
			expect((await worker.clockIn()).data?.clockIn.workDayType).toBe('WEEKLY_HOLIDAY');
		});

		it('stays the same for a second shift on a corrected day', async () => {
			const worker = await newWorker();
			const _id = (await worker.clockIn()).data?.clockIn._id;
			setTime('2026-03-02T12:00:00');
			await worker.clockOut(_id);
			await logs.updateOne({ _id }, { workDayType: 'PUBLIC_HOLIDAY' });
			expect((await worker.clockIn()).data?.clockIn.workDayType).toBe('PUBLIC_HOLIDAY');
		});
	});

	it('is refused outside the work period', async () => {
		const worker = await newWorker({ startedAt: '2026-03-02', endedAt: '2026-03-03' });
		setTime('2026-03-01T23:59:00');
		expect(codeOf(await worker.clockIn())).toBe('BAD_REQUEST');
		setTime('2026-03-04T00:00:00');
		expect(codeOf(await worker.clockIn())).toBe('BAD_REQUEST');
		setTime('2026-03-03T23:59:00');
		expect((await worker.clockIn()).data).toBeTruthy();
	});

	it('is open to the owner only', async () => {
		const [worker, other] = [await newWorker(), await newWorker()];
		const _id = (await worker.clockIn()).data?.clockIn._id;
		setTime('2026-03-02T18:00:00');

		expect(await other.clockIn(worker.workplaceId)).toEqual(await other.clockIn(UNKNOWN_ID));
		expect(await other.clockOut(_id)).toEqual(await other.clockOut(UNKNOWN_ID));
		expect(codeOf(await other.clockOut(_id))).toBe('NOT_FOUND');
		expect((await logs.findById(_id).lean())?.workEndAt).toBeNull();

		expect(codeOf(await api.gql(CLOCK_IN, { id: worker.workplaceId }))).toBe('UNAUTHENTICATED');
		for (const type of [MemberType.AGENT, MemberType.ADMIN]) {
			const { accessToken } = await api.signup(`role_${type}`, type);
			expect(codeOf(await api.gql(CLOCK_IN, { id: worker.workplaceId }, accessToken))).toBe('FORBIDDEN');
			expect(codeOf(await api.gql(CLOCK_OUT, { id: _id }, accessToken))).toBe('FORBIDDEN');
		}
	});
});
