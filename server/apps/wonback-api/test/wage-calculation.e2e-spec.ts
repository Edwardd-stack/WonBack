import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { WageCalculation } from './../src/libs/dto/wage-calculation/wage-calculation.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, meetingPoint, startApi, WORKPLACE_INPUT } from './api.js';

const SETTLEMENT = `dueAmount paidAmount difference estimatedInterest dueAt interestFrom expireAt isExpired`;
const CALCULATION = `_id caseId calcVersion wageRuleIds calcEngineVersion calcAsOf inputHash createdAt
	calcScenarios {
		assumedSize
		items {
			type month minutes hourlyRate multiplier amount alternativeAmount needsReview sources { title url }
		}
		months { month ${SETTLEMENT} }
		severance { ${SETTLEMENT} }
		totals { due paid difference estimatedInterest needsReview }
		assumptions
		warnings { code dates }
	}`;
const CALCULATE = `mutation ($id: String!) { calculateWage(caseId: $id) { ${CALCULATION} } }`;
const LIST = `query ($id: String!) { getWageCalculations(caseId: $id) { ${CALCULATION} } }`;
const CASE = `caseCalcVersion caseCalcAmount caseExpireAt caseExpiredAmount casePayments { month amount }`;
const RULES = `{ getWageRules { _id effectiveFrom } }`;

const NOW = Date.parse('2026-07-20T12:00:00+09:00');

describe('wage calculations (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let token: string;
	let otherToken: string;
	let adminToken: string;

	const run = async (query: string, input: object, as = token) => {
		const { data, errors } = await api.gql(query, { input }, as);
		if (!data) throw new Error(JSON.stringify(errors));
		return Object.values(data)[0];
	};
	const newWorkplace = async (extra: object = {}): Promise<string> => {
		const query = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;
		return (await run(query, { ...WORKPLACE_INPUT, ...extra }))._id;
	};
	/** 09:00 to 18:00 with an hour break = 8 hours. */
	const work = async (workplaceId: string, workDate: string, end = '18:00'): Promise<string> => {
		const query = `mutation ($input: WorkLogInput!) { createWorkLog(input: $input) { _id } }`;
		const log = {
			workplaceId,
			workDate,
			workStatus: 'WORKED',
			workDayType: 'WORKDAY',
			workStartAt: `${workDate}T09:00:00+09:00`,
			workEndAt: `${workDate}T${end}:00+09:00`,
			workBreakMinutes: 60,
		};
		return (await run(query, log))._id;
	};
	const caseInput = (workplaceId: string, extra: object = {}) => ({
		workplaceId,
		caseTypes: ['BASE_WAGE'],
		caseLanguage: 'UZ',
		casePeriodStart: '2026-03-01',
		casePeriodEnd: '2026-03-31',
		caseReportedAmount: 100_000,
		casePayments: [{ month: '2026-03', amount: 500_000 }],
		...extra,
	});
	const createCase = `mutation ($input: CaseInput!) { createCase(input: $input) { _id } }`;
	const newCase = async (workplaceId: string, extra: object = {}): Promise<string> =>
		(await run(createCase, caseInput(workplaceId, extra)))._id;
	const updateCase = (_id: string, extra: object) =>
		api.gql(
			`mutation ($input: CaseUpdate!) { updateCase(input: $input) { ${CASE} } }`,
			{ input: { _id, ...extra } },
			token,
		);
	const calculate = (id: string, as = token) => api.gql(CALCULATE, { id }, as);
	const calculated = async (id: string) => {
		const { data, errors } = await calculate(id);
		if (!data) throw new Error(JSON.stringify(errors));
		return data.calculateWage;
	};
	const versions = async (id: string) => (await api.gql(LIST, { id }, token)).data?.getWageCalculations;
	const getCase = async (id: string) =>
		(await api.gql(`query ($id: String!) { getCase(caseId: $id) { ${CASE} } }`, { id }, token)).data?.getCase;
	const calculatedEvents = async (caseId: string) => {
		const query = `query ($input: CaseEventsInquiry!) { getCaseEvents(input: $input) { list { eventRefId } } }`;
		const input = { page: 1, limit: 50, direction: 'ASC', search: { caseId, eventType: 'CALCULATED' } };
		return (await run(query, input)).list.map(({ eventRefId }: { eventRefId: string }) => eventRefId);
	};

	/** One full week, Monday 2 March to Friday 6 March: 40 hours. */
	const workWeek = async (workplaceId: string) => {
		for (const day of ['02', '03', '04', '05', '06']) await work(workplaceId, `2026-03-${day}`);
	};

	beforeAll(async () => {
		api = await startApi();
		token = (await api.signup('worker1')).accessToken;
		otherToken = (await api.signup('worker2')).accessToken;
		adminToken = (await api.signup('boss', MemberType.ADMIN)).accessToken;
	});
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'], now: NOW });
	});
	afterEach(() => {
		vi.useRealTimers();
	});
	afterAll(() => api.app.close());

	it('calculates one week by hand-checked numbers and saves it as version 1', async () => {
		const workplaceId = await newWorkplace();
		await workWeek(workplaceId);
		const caseId = await newCase(workplaceId);
		const result = await calculated(caseId);

		// 40 h × 11,000 = 440,000 and a paid weekly holiday of 8 h × 11,000 = 88,000.
		// Late since 11 April: 28,000 × 20% × 101 days / 365 = 1,550.
		expect(result).toMatchObject({ caseId, calcVersion: 1, calcEngineVersion: '1.0.0', calcAsOf: '2026-07-20' });
		expect(result.inputHash).toMatch(/^[0-9a-f]{64}$/);
		expect(result.calcScenarios).toHaveLength(1);
		const [scenario] = result.calcScenarios;
		expect(scenario.items).toMatchObject([
			{ type: 'BASE_WAGE', month: '2026-03', minutes: 2_400, hourlyRate: 11_000, multiplier: 1, amount: 440_000 },
			{ type: 'WEEKLY_HOLIDAY', month: '2026-03', minutes: 480, hourlyRate: 11_000, multiplier: 1, amount: 88_000 },
		]);
		for (const { sources } of scenario.items) {
			expect(sources.length).toBeGreaterThan(0);
			for (const { title, url } of sources) {
				expect(title).toBeTruthy();
				expect(url).toMatch(/^https:\/\/www\.law\.go\.kr\//);
			}
		}
		expect(scenario.months).toEqual([
			{
				month: '2026-03',
				dueAmount: 528_000,
				paidAmount: 500_000,
				difference: 28_000,
				estimatedInterest: 1_550,
				dueAt: '2026-04-10',
				interestFrom: '2026-04-11',
				expireAt: '2029-04-10',
				isExpired: false,
			},
		]);
		expect(scenario.totals).toMatchObject({ due: 528_000, paid: 500_000, difference: 28_000 });
		expect(scenario.assumptions).toContain('INTEREST_IS_ESTIMATE');

		expect(await getCase(caseId)).toMatchObject({
			caseCalcVersion: 1,
			caseCalcAmount: 28_000,
			caseExpireAt: '2029-04-10',
			caseExpiredAmount: 0,
		});
		expect(await calculatedEvents(caseId)).toEqual([result._id]);
	});

	it('says 0 when the pay was correct, and nothing when no payment was entered', async () => {
		const workplaceId = await newWorkplace();
		await workWeek(workplaceId);
		const correct = await newCase(workplaceId, { casePayments: [{ month: '2026-03', amount: 528_000 }] });
		await calculated(correct);
		expect(await getCase(correct)).toMatchObject({ caseCalcAmount: 0, caseExpireAt: null });

		const unknown = await newCase(workplaceId, { casePayments: [] });
		const { calcScenarios } = await calculated(unknown);
		expect(calcScenarios[0].warnings).toContainEqual({ code: 'PAYMENT_NOT_RECORDED', dates: ['2026-03'] });
		expect(await getCase(unknown)).toMatchObject({ caseCalcVersion: 1, caseCalcAmount: null });
	});

	it('adds a version when the records change and keeps the old one as it was', async () => {
		const workplaceId = await newWorkplace();
		await workWeek(workplaceId);
		const caseId = await newCase(workplaceId);
		const first = await calculated(caseId);
		await work(workplaceId, '2026-03-09');
		const second = await calculated(caseId);
		expect(second.calcVersion).toBe(2);
		expect(second.calcScenarios[0].totals.due).toBe(616_000);
		expect(second.inputHash).not.toBe(first.inputHash);

		await updateCase(caseId, { casePayments: [{ month: '2026-03', amount: 616_000 }] });
		const third = await calculated(caseId);
		expect(await versions(caseId)).toEqual([third, second, first]);
		expect(await getCase(caseId)).toMatchObject({ caseCalcVersion: 3, caseCalcAmount: 0 });
	});

	it('returns the same version while nothing has changed, and a new one on another day', async () => {
		const workplaceId = await newWorkplace();
		await workWeek(workplaceId);
		const caseId = await newCase(workplaceId);
		const first = await calculated(caseId);
		expect(await calculated(caseId)).toEqual(first);
		// A record of another month is not part of this calculation.
		await work(workplaceId, '2026-05-04');
		expect(await calculated(caseId)).toEqual(first);
		expect(await calculatedEvents(caseId)).toEqual([first._id]);

		vi.setSystemTime(NOW + 24 * 60 * 60_000);
		expect(await calculated(caseId)).toMatchObject({ calcVersion: 2, calcAsOf: '2026-07-21' });
	});

	it('numbers calculations that arrive together without a gap or a repeat', async () => {
		const workplaceId = await newWorkplace();
		await workWeek(workplaceId);
		const caseId = await newCase(workplaceId);
		const same = await Promise.all(Array.from({ length: 5 }, () => calculated(caseId)));
		expect(new Set(same.map(({ calcVersion }) => calcVersion))).toEqual(new Set([1]));
		expect(await calculatedEvents(caseId)).toHaveLength(1);

		await Promise.all([
			calculated(caseId),
			...['09', '10', '11'].map(async (day) => {
				await work(workplaceId, `2026-03-${day}`);
				await calculated(caseId);
			}),
		]);
		const saved = await versions(caseId);
		expect(saved.map(({ calcVersion }: WageCalculation) => calcVersion)).toEqual(
			saved.map((_: unknown, i: number) => saved.length - i),
		);
		expect((await getCase(caseId)).caseCalcVersion).toBe(saved.length);
	});

	it('saves one version when two calculations take the same number', async () => {
		const caseId = await newCase(await newWorkplace());
		const model = api.app.get<Model<WageCalculation>>(getModelToken('WageCalculation'));
		const create = model.create.bind(model) as (doc: object) => Promise<unknown>;
		const meet = meetingPoint(2);
		const spy = vi.spyOn(model, 'create').mockImplementation((async (doc: object) => {
			await meet();
			return await create(doc);
		}) as never);
		const [first, second] = await Promise.all([calculated(caseId), calculated(caseId)]);
		expect(spy).toHaveBeenCalledTimes(2);
		spy.mockRestore();
		expect(first).toEqual(second);
		expect(await versions(caseId)).toEqual([first]);
		expect(await calculatedEvents(caseId)).toHaveLength(1);
	});

	it('gives both results when the workplace size is unknown', async () => {
		const workplaceId = await newWorkplace({ workplaceSize: 'UNKNOWN' });
		await work(workplaceId, '2026-03-02', '20:00');
		const caseId = await newCase(workplaceId, { casePayments: [{ month: '2026-03', amount: 110_000 }] });
		const { calcScenarios } = await calculated(caseId);
		// 10 hours: 110,000, or 8 h + 2 h × 1.5 = 121,000 with 5 or more employees.
		expect(
			calcScenarios.map(({ assumedSize, totals }: WageCalculation['calcScenarios'][number]) => [
				assumedSize,
				totals.due,
			]),
		).toEqual([
			['UNDER_5', 110_000],
			['FROM_5_TO_29', 121_000],
		]);
		expect(await getCase(caseId)).toMatchObject({ caseCalcAmount: 0, caseExpireAt: '2029-04-10' });
	});

	it('includes severance pay after a finished employment', async () => {
		const workplaceId = await newWorkplace({
			wageType: 'MONTHLY',
			wageAmount: 2_300_000,
			startedAt: '2025-01-01',
			endedAt: '2026-03-31',
		});
		const caseId = await newCase(workplaceId, {
			casePayments: [{ month: '2026-03', amount: 2_300_000 }],
			caseSeverancePaid: 1_000_000,
		});
		const { calcScenarios } = await calculated(caseId);
		const [{ severance, months }] = calcScenarios;
		// Ordinary daily wage 2,300,000 / 209 × 8 = 88,038.28 is higher than the average 6,900,000 / 90.
		// 88,038.28 × 30 × 455 days / 365 = 3,292,390.
		expect(severance).toMatchObject({
			dueAmount: 3_292_390,
			paidAmount: 1_000_000,
			difference: 2_292_390,
			dueAt: '2026-04-14',
			expireAt: '2029-03-31',
		});
		expect(months[0].difference).toBe(0);
		expect(await getCase(caseId)).toMatchObject({ caseCalcAmount: 2_292_390, caseExpireAt: '2029-03-31' });
	});

	it('locks the rules it used, and only those', async () => {
		const workplaceId = await newWorkplace();
		const caseId = await newCase(workplaceId);
		const { wageRuleIds } = await calculated(caseId);
		const rules: { _id: string; effectiveFrom: string }[] = (await api.gql(RULES)).data?.getWageRules;
		const idOf = (year: number) => rules.find(({ effectiveFrom }) => effectiveFrom === `${year}-01-01`)!._id;
		expect(wageRuleIds).toEqual([idOf(2026)]);

		const query = `mutation ($input: WageRuleUpdate!) { updateWageRuleByAdmin(input: $input) { _id } }`;
		const update = (year: number) =>
			api.gql(query, { input: { _id: idOf(year), ruleCheckedAt: '2026-07-01' } }, adminToken);
		expect(codeOf(await update(2026))).toBe('CONFLICT');
		expect((await update(2027)).errors).toBeUndefined();
	});

	it('explains why records cannot be calculated and saves nothing', async () => {
		const early = await newWorkplace({ startedAt: '2022-01-01' });
		const caseId = await newCase(early, {
			casePeriodStart: '2022-03-01',
			casePeriodEnd: '2022-03-31',
			casePayments: [],
		});
		const { errors } = await calculate(caseId);
		expect(errors).toMatchObject([{ message: 'No wage rule for 2022-03-01', extensions: { code: 'CONFLICT' } }]);
		expect(await versions(caseId)).toEqual([]);
		expect(await getCase(caseId)).toMatchObject({ caseCalcVersion: 0, caseCalcAmount: null });
	});

	it('checks the period again when the workplace was corrected', async () => {
		const workplaceId = await newWorkplace({ startedAt: '2026-03-16' });
		const caseId = await newCase(workplaceId, { casePeriodStart: '2026-03-16' });
		expect((await calculate(caseId)).errors).toBeUndefined();
		const query = `mutation ($input: WorkplaceUpdate!) { updateWorkplace(input: $input) { _id } }`;
		await run(query, { _id: workplaceId, startedAt: '2026-01-05' });
		expect(codeOf(await calculate(caseId))).toBe('BAD_REQUEST');
	});

	it.each([
		['a period that starts within a month', { casePeriodStart: '2026-03-02' }],
		['a period that ends within a month', { casePeriodEnd: '2026-03-30' }],
		['a payment for another month', { casePayments: [{ month: '2026-04', amount: 1 }] }],
		['two payments for one month', { casePayments: [1, 2].map((amount) => ({ month: '2026-03', amount })) }],
		['a month that does not exist', { casePayments: [{ month: '2026-13', amount: 1 }] }],
		['a negative payment', { casePayments: [{ month: '2026-03', amount: -1 }] }],
	])('refuses %s', async (_, extra) => {
		const input = caseInput(await newWorkplace(), extra);
		expect(codeOf(await api.gql(createCase, { input }, token))).toBe('BAD_REQUEST');
	});

	it('works on a filed case, not on a finished one', async () => {
		const caseId = await newCase(await newWorkplace());
		await run(`mutation ($input: CaseFiledInput!) { markCaseFiled(input: $input) { _id } }`, {
			_id: caseId,
			filedAt: '2026-05-11',
		});
		const saved = await calculated(caseId);
		await api.gql(`mutation ($id: String!) { closeCase(caseId: $id) { _id } }`, { id: caseId }, token);
		expect(codeOf(await calculate(caseId))).toBe('CONFLICT');
		expect(await versions(caseId)).toEqual([saved]);
	});

	it('is for the owner of the case only', async () => {
		const caseId = await newCase(await newWorkplace());
		expect(codeOf(await calculate(caseId, otherToken))).toBe('NOT_FOUND');
		expect(codeOf(await api.gql(LIST, { id: caseId }, otherToken))).toBe('NOT_FOUND');
		expect(codeOf(await calculate(caseId, adminToken))).toBe('FORBIDDEN');
		expect(await versions(caseId)).toEqual([]);
	});

	it('cannot be changed or deleted, not even by the server', async () => {
		const caseId = await newCase(await newWorkplace());
		await calculated(caseId);
		const model = api.app.get<Model<WageCalculation>>(getModelToken('WageCalculation'));
		await expect(model.updateOne({ caseId }, { $set: { calcVersion: 9 } }).exec()).rejects.toThrow('append-only');
		await expect(model.deleteMany({ caseId }).exec()).rejects.toThrow('append-only');
	});
});
