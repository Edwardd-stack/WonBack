import { getModelToken } from '@nestjs/mongoose';
import { addDays, toKstDate } from '@wonback/wage-engine';
import type { Model } from 'mongoose';
import type { Workplace } from './../src/libs/dto/workplace/workplace.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, startApi } from './api.js';

const WORKPLACE = `_id workplaceName workplaceAddress workplaceRegion workplaceIndustry workplaceSize
	workplaceExemptType breakMinutes hasContract
	workplaceSizeHistory { from to size } employerPhone wageType wageAmount wageAllowances { name amount isOrdinary }
	wageIncludesWeeklyHoliday weeklyHours workDays weeklyHolidayDay payDay payMonthOffset isSimpleLabor startedAt endedAt`;
const CREATE = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { ${WORKPLACE} } }`;
const UPDATE = `mutation ($input: WorkplaceUpdate!) { updateWorkplace(input: $input) { ${WORKPLACE} } }`;
const REMOVE = `mutation ($id: String!) { removeWorkplace(workplaceId: $id) { _id } }`;
const MINE = `query ($input: OrdinaryInquiry!) {
	getMyWorkplaces(input: $input) { list { ${WORKPLACE} } metaCounter { total } }
}`;

const INPUT = {
	workplaceName: 'Sample Factory',
	workplaceRegion: 'DAEJEON',
	workplaceIndustry: 'MANUFACTURING',
	workplaceSize: 'UNDER_5',
	workplaceExemptType: 'NONE',
	wageType: 'HOURLY',
	wageAmount: 11_000,
	weeklyHours: 40,
	workDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
	payDay: 10,
	breakMinutes: 60,
	hasContract: true,
	startedAt: '2026-01-05',
};

describe('workplaces (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let token: string;
	const create = (extra: object = {}, as = token) => api.gql(CREATE, { input: { ...INPUT, ...extra } }, as);
	const update = (_id: string, extra: object, as = token) => api.gql(UPDATE, { input: { _id, ...extra } }, as);
	const mine = async (as = token, extra: object = {}) =>
		(await api.gql(MINE, { input: { page: 1, limit: 10, ...extra } }, as)).data?.getMyWorkplaces;
	const newId = async (extra: object = {}) => (await create(extra)).data?.createWorkplace._id as string;

	beforeAll(async () => {
		api = await startApi();
		token = (await api.signup('worker1')).accessToken;
	});
	afterAll(() => api.app.close());

	it('saves a workplace and returns null for what the worker does not know', async () => {
		const { data } = await create({ wageAllowances: [{ name: 'Meal', amount: 100_000, isOrdinary: true }] });
		expect(data?.createWorkplace).toMatchObject({
			...INPUT,
			workplaceSizeHistory: [],
			wageAllowances: [{ name: 'Meal', amount: 100_000, isOrdinary: true }],
			wageIncludesWeeklyHoliday: null,
			weeklyHolidayDay: null,
			payMonthOffset: null,
			isSimpleLabor: null,
			endedAt: null,
		});
	});

	it.each([
		['a blank name', { workplaceName: '  ' }],
		['no pay', { wageAmount: 0 }],
		['more than 40 agreed hours', { weeklyHours: 41 }],
		['zero hours', { weeklyHours: 0 }],
		['no working days', { workDays: [] }],
		['a repeated working day', { workDays: ['MON', 'MON'] }],
		['a wrong pay day', { payDay: 32 }],
		['a wrong pay month', { payMonthOffset: 2 }],
		['a day that does not exist', { startedAt: '2026-02-30' }],
		['another date format', { startedAt: '2026-1-5' }],
		['an end before the start', { endedAt: '2026-01-04' }],
		['a wrong allowance', { wageAllowances: [{ name: 'Meal', amount: -1, isOrdinary: true }] }],
	])('refuses %s', async (_, extra) => {
		expect(codeOf(await create(extra))).toBe('BAD_REQUEST');
	});

	describe('ownership', () => {
		it('is closed to guests, AGENT and ADMIN', async () => {
			expect(codeOf(await api.gql(CREATE, { input: INPUT }))).toBe('UNAUTHENTICATED');
			for (const type of [MemberType.AGENT, MemberType.ADMIN]) {
				const { accessToken } = await api.signup(`role_${type}`, type);
				const id = await newId();
				expect(codeOf(await create({}, accessToken))).toBe('FORBIDDEN');
				expect(codeOf(await update(id, { payDay: 1 }, accessToken))).toBe('FORBIDDEN');
				expect(codeOf(await api.gql(REMOVE, { id }, accessToken))).toBe('FORBIDDEN');
				expect(codeOf(await api.gql(MINE, { input: { page: 1, limit: 1 } }, accessToken))).toBe('FORBIDDEN');
			}
		});

		it('answers another worker as if the workplace did not exist, and changes nothing', async () => {
			const other = (await api.signup('worker2')).accessToken;
			const id = await newId({ workplaceName: 'Private' });
			const unknown = await update('0'.repeat(24), { workplaceName: 'Taken' }, other);
			expect(codeOf(unknown)).toBe('NOT_FOUND');
			expect(await update(id, { workplaceName: 'Taken' }, other)).toEqual(unknown);
			expect(codeOf(await api.gql(REMOVE, { id }, other))).toBe('NOT_FOUND');

			expect(await mine(other)).toEqual({ list: [], metaCounter: [{ total: 0 }] });
			expect((await mine()).list[0]).toMatchObject({ _id: id, workplaceName: 'Private' });
		});

		it('has no way to set the owner', async () => {
			expect(codeOf(await create({ memberId: '0'.repeat(24) }))).toBe('BAD_USER_INPUT');
			expect(codeOf(await update(await newId(), { memberId: '0'.repeat(24) }))).toBe('BAD_USER_INPUT');
		});
	});

	describe('update', () => {
		it('changes only the sent fields', async () => {
			const before = (await create({ workplaceAddress: 'Sample road 1' })).data?.createWorkplace;
			const { data } = await update(before._id, { wageAmount: 12_000, endedAt: '2026-06-30' });
			expect(data?.updateWorkplace).toEqual({ ...before, wageAmount: 12_000, endedAt: '2026-06-30' });
		});

		it('clears optional fields with null and refuses null for the others', async () => {
			const id = await newId({ workplaceAddress: 'Sample road 1', endedAt: '2026-06-30' });
			const { data } = await update(id, { workplaceAddress: null, endedAt: null });
			expect(data?.updateWorkplace).toMatchObject({ workplaceAddress: null, endedAt: null });
			for (const field of ['workplaceName', 'wageAmount', 'workDays', 'workplaceSize', 'startedAt', 'wageAllowances']) {
				expect(codeOf(await update(id, { [field]: null }))).toBe('BAD_REQUEST');
			}
		});

		it('checks a new end date against the saved start date', async () => {
			expect(codeOf(await update(await newId(), { endedAt: '2025-12-31' }))).toBe('BAD_REQUEST');
		});
	});

	describe('number of employees', () => {
		const change = (id: string, workplaceSize: string, workplaceSizeChangedAt?: string) =>
			update(id, { workplaceSize, workplaceSizeChangedAt });

		it('keeps every earlier period', async () => {
			const id = await newId();
			await change(id, 'FROM_5_TO_29', '2026-04-01');
			const { data } = await change(id, 'OVER_30', '2026-09-01');
			expect(data?.updateWorkplace).toMatchObject({
				workplaceSize: 'OVER_30',
				workplaceSizeHistory: [
					{ from: '2026-01-05', to: '2026-03-31', size: 'UNDER_5' },
					{ from: '2026-04-01', to: '2026-08-31', size: 'FROM_5_TO_29' },
				],
			});
		});

		it('never replaces the size without a date, and accepts the unchanged size', async () => {
			const id = await newId();
			expect(codeOf(await change(id, 'OVER_30'))).toBe('BAD_REQUEST');
			expect(codeOf(await update(id, { workplaceSizeChangedAt: '2026-04-01' }))).toBe('BAD_REQUEST');
			expect((await change(id, 'UNDER_5')).data?.updateWorkplace.workplaceSizeHistory).toEqual([]);
		});

		it('refuses a date before the first day, after the last day or in the future', async () => {
			const id = await newId({ endedAt: '2026-06-30' });
			expect(codeOf(await change(id, 'OVER_30', '2026-01-04'))).toBe('BAD_REQUEST');
			expect(codeOf(await change(id, 'OVER_30', '2026-07-01'))).toBe('BAD_REQUEST');
			const today = toKstDate(new Date());
			expect(codeOf(await change(await newId(), 'OVER_30', addDays(today, 1)))).toBe('BAD_REQUEST');
			expect((await change(await newId(), 'OVER_30', today)).data).toBeTruthy();
		});

		it('follows a corrected first day', async () => {
			const id = await newId();
			await change(id, 'FROM_5_TO_29', '2026-04-01');
			const { data } = await update(id, { startedAt: '2025-12-01' });
			expect(data?.updateWorkplace.workplaceSizeHistory).toEqual([
				{ from: '2025-12-01', to: '2026-03-31', size: 'UNDER_5' },
			]);
		});

		it('loses nothing when two updates load the same version', async () => {
			const id = await newId();
			const model = api.app.get<Model<Workplace>>(getModelToken('Workplace'));
			// Another request changes the workplace between this one's read and write.
			const save = vi.spyOn(model.prototype, 'save').mockImplementationOnce(async function (this: any) {
				await model.updateOne({ _id: id }, { workplaceName: 'Changed first', $inc: { __v: 1 } });
				return await this.save();
			});
			expect(codeOf(await change(id, 'OVER_30', '2026-04-01'))).toBe('CONFLICT');
			save.mockRestore();
			expect((await mine()).list[0]).toMatchObject({ workplaceName: 'Changed first', workplaceSize: 'UNDER_5' });
		});
	});

	it('hides a removed workplace but keeps the record', async () => {
		const { accessToken } = await api.signup('worker3');
		const ids: string[] = [];
		for (const workplaceName of ['A', 'B', 'C']) {
			ids.push((await create({ workplaceName }, accessToken)).data?.createWorkplace._id);
		}
		expect((await api.gql(REMOVE, { id: ids[1] }, accessToken)).data?.removeWorkplace._id).toBe(ids[1]);

		const page = await mine(accessToken, { limit: 1, page: 2, direction: 'ASC' });
		expect(page.list.map((w: any) => w.workplaceName)).toEqual(['C']);
		expect(page.metaCounter).toEqual([{ total: 2 }]);
		expect(codeOf(await update(ids[1], { payDay: 1 }, accessToken))).toBe('NOT_FOUND');
		expect(codeOf(await api.gql(REMOVE, { id: ids[1] }, accessToken))).toBe('NOT_FOUND');

		const model = api.app.get<Model<Workplace>>(getModelToken('Workplace'));
		expect((await model.findById(ids[1]).lean())?.deletedAt).toBeInstanceOf(Date);
	});
});
