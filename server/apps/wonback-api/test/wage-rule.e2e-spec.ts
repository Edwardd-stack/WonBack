import { getModelToken } from '@nestjs/mongoose';
import { addDays, toKstDate } from '@wonback/wage-engine';
import type { Model } from 'mongoose';
import { WageRuleService } from './../src/components/wage-rule/wage-rule.service.js';
import type { WageRule } from './../src/libs/dto/wage-rule/wage-rule.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, startApi } from './api.js';

const RULE = `_id effectiveFrom effectiveTo minHourlyWage overtimeRate nightRate holidayRate holidayOver8Rate
	lateInterestRate probationMinRate limitationYears ruleSourceUrls ruleCheckedAt`;
const LIST = `{ getWageRules { ${RULE} } }`;
const CREATE = `mutation ($input: WageRuleInput!) { createWageRuleByAdmin(input: $input) { ${RULE} } }`;
const UPDATE = `mutation ($input: WageRuleUpdate!) { updateWageRuleByAdmin(input: $input) { ${RULE} } }`;

/** Made-up numbers for a day far in the future. */
const INPUT = {
	effectiveFrom: '2090-01-01',
	minHourlyWage: 50_000,
	overtimeRate: 0.5,
	nightRate: 0.5,
	holidayRate: 0.5,
	holidayOver8Rate: 1,
	lateInterestRate: 0.2,
	probationMinRate: 0.9,
	limitationYears: 3,
	ruleSourceUrls: ['https://www.law.go.kr/법령/최저임금법'],
	ruleCheckedAt: '2026-12-24',
};

describe('wage rules (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let adminToken: string;
	let rules: Model<WageRule>;

	const list = async () => (await api.gql(LIST)).data?.getWageRules as WageRule[];
	const create = (extra: object = {}, as: string | undefined = adminToken) =>
		api.gql(CREATE, { input: { ...INPUT, ...extra } }, as);
	const update = (_id: string, extra: object, as: string | undefined = adminToken) =>
		api.gql(UPDATE, { input: { _id, ...extra } }, as);

	beforeAll(async () => {
		api = await startApi();
		adminToken = (await api.signup('boss', MemberType.ADMIN)).accessToken;
		rules = api.app.get<Model<WageRule>>(getModelToken('WageRule'));
	});
	afterAll(() => api.app.close());

	it('starts with the minimum wages of 2023 to 2027 and shows them, with sources, to everyone', async () => {
		const saved = await list();
		expect(
			saved.map(({ effectiveFrom, effectiveTo, minHourlyWage }) => [effectiveFrom, effectiveTo, minHourlyWage]),
		).toEqual([
			['2023-01-01', '2023-12-31', 9_620],
			['2024-01-01', '2024-12-31', 9_860],
			['2025-01-01', '2025-12-31', 10_030],
			['2026-01-01', '2026-12-31', 10_320],
			['2027-01-01', null, 10_700],
		]);
		for (const { ruleSourceUrls, ruleCheckedAt } of saved) {
			expect(ruleSourceUrls).toContain('https://www.minimumwage.go.kr/minWage/policy/decisionMain.do');
			expect(ruleCheckedAt).toBe('2026-12-24');
		}
	});

	it('does not bring back or repeat the initial rules when the server starts again', async () => {
		const service = api.app.get(WageRuleService);
		await Promise.all([service.onModuleInit(), service.onModuleInit()]);
		expect(await list()).toHaveLength(5);
	});

	it('ends a rule on the day before the next one', async () => {
		const { data } = await create();
		expect(data?.createWageRuleByAdmin).toMatchObject({ ...INPUT, effectiveTo: null });
		const middle = (await create({ effectiveFrom: '2089-07-01' })).data?.createWageRuleByAdmin;
		expect(middle.effectiveTo).toBe('2089-12-31');
		expect((await list()).find(({ effectiveFrom }) => effectiveFrom === '2027-01-01')?.effectiveTo).toBe('2089-06-30');
	});

	it('refuses a second rule from the same day, also when both arrive together', async () => {
		const results = await Promise.all([1, 2, 3].map(() => create({ effectiveFrom: '2091-01-01' })));
		expect(results.map(codeOf).filter((code) => code === 'CONFLICT')).toHaveLength(2);
		const { _id } = (await create({ effectiveFrom: '2092-01-01' })).data?.createWageRuleByAdmin ?? {};
		expect(codeOf(await update(_id, { effectiveFrom: '2091-01-01' }))).toBe('CONFLICT');
	});

	it.each([
		['no source', { ruleSourceUrls: [] }],
		['a source that is not a link', { ruleSourceUrls: ['최저임금법'] }],
		['a script as a source', { ruleSourceUrls: ['javascript:alert(1)'] }],
		['an insecure link', { ruleSourceUrls: ['http://www.law.go.kr'] }],
		['a day that does not exist', { effectiveFrom: '2093-02-30' }],
		['a check date in the future', { ruleCheckedAt: addDays(toKstDate(new Date()), 1) }],
		['no wage', { minHourlyWage: 0 }],
		['a percentage instead of a share', { probationMinRate: 90 }],
	])('refuses %s', async (_, extra) => {
		expect(codeOf(await create({ effectiveFrom: '2093-01-01', ...extra }))).toBe('BAD_REQUEST');
	});

	it('changes only the sent fields of an unused rule', async () => {
		const { _id } = (await create({ effectiveFrom: '2094-01-01' })).data?.createWageRuleByAdmin ?? {};
		const { data } = await update(_id, { minHourlyWage: 51_000 });
		expect(data?.updateWageRuleByAdmin).toMatchObject({ ...INPUT, effectiveFrom: '2094-01-01', minHourlyWage: 51_000 });
	});

	it('does not change a rule that a calculation has used', async () => {
		const { _id } = (await create({ effectiveFrom: '2095-01-01' })).data?.createWageRuleByAdmin ?? {};
		await rules.updateOne({ _id }, { ruleUsedAt: new Date() });
		expect(codeOf(await update(_id, { minHourlyWage: 1 }))).toBe('CONFLICT');
		expect((await rules.findById(_id).lean<WageRule>())?.minHourlyWage).toBe(INPUT.minHourlyWage);
		expect(codeOf(await update('0'.repeat(24), { minHourlyWage: 1 }))).toBe('NOT_FOUND');
	});

	it('lets only admins write', async () => {
		const worker = (await api.signup('worker1')).accessToken;
		const [{ _id }] = await list();
		expect(codeOf(await create({ effectiveFrom: '2096-01-01' }, worker))).toBe('FORBIDDEN');
		expect(codeOf(await update(String(_id), { minHourlyWage: 1 }, worker))).toBe('FORBIDDEN');
		expect(codeOf(await api.gql(CREATE, { input: { ...INPUT, effectiveFrom: '2096-01-01' } }))).toBe('UNAUTHENTICATED');
	});
});
