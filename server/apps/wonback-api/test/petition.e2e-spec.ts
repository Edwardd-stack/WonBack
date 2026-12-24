import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import request from 'supertest';
import { extractText, getDocumentProxy } from 'unpdf';
import type { Petition } from './../src/libs/dto/petition/petition.js';
import { codeOf, meetingPoint, startApi, WORKPLACE_INPUT } from './api.js';

const FIELDS = `_id caseId petitionStatus petitionLanguage petitionStory petitionContentKo calcVersion confirmedAt`;
const CREATE = `mutation ($input: PetitionInput!) { createPetition(input: $input) { ${FIELDS} } }`;
const UPDATE = `mutation ($input: PetitionUpdate!) { updatePetition(input: $input) { ${FIELDS} } }`;
const CONFIRM = `mutation ($input: PetitionConfirmInput!) { confirmPetition(input: $input) { ${FIELDS} } }`;
const LIST = `query ($id: String!) { getPetitions(caseId: $id) { ${FIELDS} } }`;
const PDF = `query ($id: String!) { getPetitionPdf(petitionId: $id) { url expiresAt } }`;
const NOW = Date.parse('2026-07-20T12:00:00+09:00');

describe('petitions (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let token: string;
	let otherToken: string;
	let workplaceId: string;

	const run = async (query: string, variables: object, as = token) => {
		const { data, errors } = await api.gql(query, variables, as);
		if (!data) throw new Error(JSON.stringify(errors));
		return Object.values(data)[0];
	};
	const calculate = (id: string) =>
		run(`mutation ($id: String!) { calculateWage(caseId: $id) { calcVersion } }`, { id });
	const newCase = async (isCalculated = true): Promise<string> => {
		const input = {
			workplaceId,
			caseTypes: ['BASE_WAGE'],
			caseLanguage: 'UZ',
			casePeriodStart: '2026-03-01',
			casePeriodEnd: '2026-03-31',
			caseReportedAmount: 0,
			casePayments: [{ month: '2026-03', amount: 80_000 }],
		};
		const { _id } = await run(`mutation ($input: CaseInput!) { createCase(input: $input) { _id } }`, { input });
		if (isCalculated) await calculate(_id);
		return _id;
	};
	const input = (caseId: string, extra: object = {}) => ({
		caseId,
		petitionLanguage: 'UZ',
		petitionStory: 'Oʻzim yozgan matn',
		petitionContentKo: '3월 급여를 함께 확인하고 싶습니다.',
		...extra,
	});
	const create = (caseId: string, extra: object = {}, as = token) =>
		api.gql(CREATE, { input: input(caseId, extra) }, as);
	const newDraft = async (extra: object = {}) => {
		const caseId = await newCase();
		return { caseId, id: (await create(caseId, extra)).data?.createPetition._id as string };
	};
	const versionOf = async (id: string) => {
		const petitions = api.app.get<Model<Petition>>(getModelToken('Petition'));
		return (await petitions.findById(id).lean<Petition>())?.__v ?? 0;
	};
	const confirm = async (_id: string, calcVersion = 1, as = token) =>
		await api.gql(CONFIRM, { input: { _id, calcVersion, petitionVersion: await versionOf(_id) } }, as);
	const linkOf = async (id: string, as = token) => (await api.gql(PDF, { id }, as)).data?.getPetitionPdf.url as string;
	const open = (url: string) => request(api.app.getHttpServer()).get(`/${url}`).responseType('blob');
	const textOf = async (id: string) => {
		const { body } = await open(await linkOf(id)).expect(200);
		const { text } = await extractText(await getDocumentProxy(new Uint8Array(body as Buffer)), { mergePages: true });
		return text.replace(/\s+/g, ' ');
	};

	beforeAll(async () => {
		api = await startApi();
		token = (await api.signup('worker1')).accessToken;
		otherToken = (await api.signup('worker2')).accessToken;
	});
	beforeEach(async () => {
		vi.useFakeTimers({ toFake: ['Date'], now: NOW });
		const workplace = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;
		workplaceId = (await run(workplace, { input: { ...WORKPLACE_INPUT, workplaceName: '샘플 근무지' } }))._id;
		const workLog = {
			workplaceId,
			workDate: '2026-03-02',
			workStatus: 'WORKED',
			workStartAt: '2026-03-02T09:00:00+09:00',
			workEndAt: '2026-03-02T18:00:00+09:00',
			workBreakMinutes: 60,
		};
		await run(`mutation ($input: WorkLogInput!) { createWorkLog(input: $input) { _id } }`, { input: workLog });
	});
	afterEach(() => {
		vi.useRealTimers();
	});
	afterAll(() => api.app.close());

	it('needs a calculation first', async () => {
		expect(codeOf(await create(await newCase(false)))).toBe('BAD_REQUEST');
	});

	it('saves a draft and lets the worker change it', async () => {
		const { caseId, id } = await newDraft();
		const changed = await api.gql(UPDATE, { input: { _id: id, petitionStory: 'Yangi matn' } }, token);
		expect(changed.data?.updatePetition).toMatchObject({
			caseId,
			petitionStatus: 'DRAFT',
			petitionStory: 'Yangi matn',
			petitionContentKo: '3월 급여를 함께 확인하고 싶습니다.',
			calcVersion: null,
			confirmedAt: null,
		});
	});

	it('keeps one draft per case, also for two requests at the same moment', async () => {
		const caseId = await newCase();
		const model = api.app.get<Model<Petition>>(getModelToken('Petition'));
		const meet = meetingPoint(2);
		const real = model.create.bind(model);
		const spy = vi.spyOn(model, 'create').mockImplementation((async (doc: object) => {
			await meet();
			return await real(doc);
		}) as never);
		const results = await Promise.all([create(caseId), create(caseId)]);
		spy.mockRestore();
		expect(results.filter((result) => codeOf(result) === 'CONFLICT')).toHaveLength(1);
		expect(await run(LIST, { id: caseId })).toHaveLength(1);
	});

	it('cannot be confirmed without a Korean text', async () => {
		const { id } = await newDraft({ petitionContentKo: ' ' });
		expect(codeOf(await confirm(id))).toBe('BAD_REQUEST');
		const korean = await newDraft({
			petitionLanguage: 'KO',
			petitionStory: '확인 부탁드립니다.',
			petitionContentKo: null,
		});
		expect((await confirm(korean.id)).data?.confirmPetition.petitionStatus).toBe('CONFIRMED');
	});

	it('cannot be confirmed with a calculation that the worker has not seen', async () => {
		const { caseId, id } = await newDraft();
		vi.setSystemTime(NOW + 86_400_000);
		await calculate(caseId);
		expect(codeOf(await confirm(id, 1))).toBe('CONFLICT');
		expect((await confirm(id, 2)).data?.confirmPetition.calcVersion).toBe(2);
	});

	it('never changes after it is confirmed', async () => {
		const { caseId, id } = await newDraft();
		await confirm(id);
		expect(codeOf(await api.gql(UPDATE, { input: { _id: id, petitionStory: 'x' } }, token))).toBe('CONFLICT');
		expect(codeOf(await confirm(id))).toBe('CONFLICT');

		const before = await textOf(id);
		const rename = `mutation ($input: WorkplaceUpdate!) { updateWorkplace(input: $input) { _id } }`;
		await run(rename, { input: { _id: workplaceId, workplaceName: 'Another name', wageAmount: 20_000 } });
		await calculate(caseId);
		expect(await textOf(id)).toBe(before);
		// A new draft may follow.
		expect((await create(caseId)).data?.createPetition.petitionStatus).toBe('DRAFT');
		expect(await run(LIST, { id: caseId })).toHaveLength(2);
	});

	it('is recorded in the history of the case', async () => {
		const { caseId, id } = await newDraft();
		await confirm(id);
		const events = await run(
			`query ($input: CaseEventsInquiry!) { getCaseEvents(input: $input) { list { eventRefId } } }`,
			{ input: { page: 1, limit: 10, search: { caseId, eventType: 'PETITION_CONFIRMED' } } },
		);
		expect(events.list).toEqual([{ eventRefId: id }]);
	});

	it('prints Korean text, the original text and the amounts', async () => {
		const { id } = await newDraft();
		const draft = await textOf(id);
		for (const part of ['초안', '샘플 근무지', '3월 급여를 함께 확인하고 싶습니다.', 'Oʻzim yozgan matn']) {
			expect(draft).toContain(part);
		}
		// 8 h × 11,000 = 88,000, paid 80,000.
		for (const amount of ['88,000원', '80,000원', '8,000원']) expect(draft).toContain(amount);
		await confirm(id);
		const confirmed = await textOf(id);
		expect(confirmed).toContain('확정일 2026. 07. 20.');
		expect(confirmed).not.toContain('초안');
	});

	it('opens only through a link of its owner that has not expired', async () => {
		const { id } = await newDraft();
		expect(codeOf(await api.gql(PDF, { id }, otherToken))).toBe('NOT_FOUND');
		const url = await linkOf(id);
		const res = await open(url).expect(200);
		expect(res.headers).toMatchObject({ 'content-type': 'application/pdf', 'cache-control': 'private, no-store' });
		await open(url.replace('petitions', 'evidences')).expect(404);
		await open(url.split('?')[0]).expect(404);
		vi.setSystemTime(NOW + 5 * 60_000);
		await open(url).expect(404);
	});

	it('is closed to everyone else', async () => {
		const { caseId, id } = await newDraft();
		expect(codeOf(await create(caseId, {}, otherToken))).toBe('NOT_FOUND');
		expect(codeOf(await api.gql(UPDATE, { input: { _id: id } }, otherToken))).toBe('NOT_FOUND');
		expect(codeOf(await confirm(id, 1, otherToken))).toBe('NOT_FOUND');
		expect(codeOf(await api.gql(LIST, { id: caseId }, otherToken))).toBe('NOT_FOUND');
		expect(codeOf(await api.gql(LIST, { id: caseId }))).toBe('UNAUTHENTICATED');
	});
});
