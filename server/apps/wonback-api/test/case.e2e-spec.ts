import { addDays, toKstDate } from '@wonback/wage-engine';
import { CaseService } from './../src/components/case/case.service.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { CASE_INPUT, codeOf, meetingPoint, startApi, WORKPLACE_INPUT } from './api.js';

const CASE = `_id workplaceId caseStatus caseTypes caseRegion caseIndustry caseLanguage casePeriodStart casePeriodEnd
	caseReportedAmount caseSettledAmount caseDesc filedAt resolvedAt`;
const CREATE = `mutation ($input: CaseInput!) { createCase(input: $input) { ${CASE} } }`;
const UPDATE = `mutation ($input: CaseUpdate!) { updateCase(input: $input) { ${CASE} } }`;
const GET = `query ($id: String!) { getCase(caseId: $id) { ${CASE} } }`;
const MINE = `query ($input: MyCasesInquiry!) { getMyCases(input: $input) { list { _id } metaCounter { total } } }`;
const REMOVE = `mutation ($id: String!) { removeCase(caseId: $id) { _id caseStatus } }`;
const CLOSE = `mutation ($id: String!) { closeCase(caseId: $id) { caseStatus } }`;
const FILE = `mutation ($input: CaseFiledInput!) { markCaseFiled(input: $input) { caseStatus filedAt } }`;
const RESOLVE = `mutation ($input: CaseResolveInput!) {
	resolveCase(input: $input) { caseStatus caseSettledAmount resolvedAt }
}`;
const ALL = `query ($input: AllCasesInquiry!) {
	getAllCasesByAdmin(input: $input) {
		list { _id caseStatus caseTypes caseRegion caseIndustry caseLanguage caseAmountRange casePeriodMonths }
		metaCounter { total }
	}
}`;
const UPLOAD = `mutation ($file: Upload!, $input: EvidenceInput!) {
	evidenceUploader(file: $file, input: $input) { _id caseId }
}`;
const EVIDENCE_UPDATE = `mutation ($input: EvidenceUpdate!) { updateEvidence(input: $input) { evidenceTitle caseId } }`;
const EVIDENCE_REMOVE = `mutation ($id: String!) { removeEvidence(evidenceId: $id) { _id } }`;
const WORKPLACE_REMOVE = `mutation ($id: String!) { removeWorkplace(workplaceId: $id) { _id } }`;

let count = 0;

describe('cases (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let token: string;
	let otherToken: string;
	let adminToken: string;
	let workplaceId: string;

	const createWorkplace = async (as = token, extra: object = {}) => {
		const query = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;
		const result = await api.gql(query, { input: { ...WORKPLACE_INPUT, ...extra } }, as);
		return result.data?.createWorkplace._id as string;
	};
	const create = (extra: object = {}, as = token) =>
		api.gql(CREATE, { input: { ...CASE_INPUT, workplaceId, ...extra } }, as);
	const newId = async (extra: object = {}) => (await create(extra)).data?.createCase._id as string;
	const update = (_id: string, extra: object, as = token) => api.gql(UPDATE, { input: { _id, ...extra } }, as);
	const file = (_id: string, filedAt = '2026-05-11', as = token) => api.gql(FILE, { input: { _id, filedAt } }, as);
	const resolve = (_id: string, caseSettledAmount = 900_000, as = token) =>
		api.gql(RESOLVE, { input: { _id, caseSettledAmount } }, as);
	const close = (id: string, as = token) => api.gql(CLOSE, { id }, as);
	const remove = (id: string, as = token) => api.gql(REMOVE, { id }, as);
	const get = async (id: string, as = token) => (await api.gql(GET, { id }, as)).data?.getCase;
	const upload = (extra: object = {}) => {
		const input = { workplaceId, evidenceType: 'ETC', evidenceTitle: 'Note', evidenceMaskConfirmed: true, ...extra };
		return api.uploadFile(UPLOAD, { input }, Buffer.from(`%PDF-1.7 case ${++count}`), token);
	};

	beforeAll(async () => {
		api = await startApi();
		token = (await api.signup('worker1')).accessToken;
		otherToken = (await api.signup('worker2')).accessToken;
		adminToken = (await api.signup('boss', MemberType.ADMIN)).accessToken;
		workplaceId = await createWorkplace();
	});
	afterAll(() => api.app.close());

	it('creates a draft with the region and industry of the workplace', async () => {
		const { data } = await create({ caseDesc: 'Hours of March and April' });
		expect(data?.createCase).toMatchObject({
			...CASE_INPUT,
			workplaceId,
			caseStatus: 'DRAFT',
			caseRegion: WORKPLACE_INPUT.workplaceRegion,
			caseIndustry: WORKPLACE_INPUT.workplaceIndustry,
			caseDesc: 'Hours of March and April',
			caseSettledAmount: null,
			filedAt: null,
			resolvedAt: null,
		});
	});

	it.each([
		['no type', { caseTypes: [] }, 'BAD_REQUEST'],
		['a repeated type', { caseTypes: ['NIGHT', 'NIGHT'] }, 'BAD_REQUEST'],
		['a negative amount', { caseReportedAmount: -1 }, 'BAD_REQUEST'],
		['an end before the start', { casePeriodStart: '2026-05-01' }, 'BAD_REQUEST'],
		['days before the work started', { casePeriodStart: '2026-01-04' }, 'BAD_REQUEST'],
		['days in the future', { casePeriodEnd: addDays(toKstDate(new Date()), 1) }, 'BAD_REQUEST'],
		['a very long text', { caseDesc: 'a'.repeat(2001) }, 'BAD_REQUEST'],
		['an unknown workplace', { workplaceId: '0'.repeat(24) }, 'NOT_FOUND'],
	])('refuses %s', async (_, extra, code) => {
		expect(codeOf(await create(extra))).toBe(code);
	});

	it('changes only the sent fields and checks the period as a whole', async () => {
		const id = await newId({ caseDesc: 'First text' });
		const { data } = await update(id, { caseReportedAmount: 2_000_000 });
		expect(data?.updateCase).toMatchObject({ ...CASE_INPUT, caseReportedAmount: 2_000_000, caseDesc: 'First text' });
		expect((await update(id, { caseDesc: null })).data?.updateCase.caseDesc).toBeNull();
		expect(codeOf(await update(id, { casePeriodStart: '2026-05-01' }))).toBe('BAD_REQUEST');
	});

	it('goes from draft to filed to resolved', async () => {
		const id = await newId();
		expect((await file(id)).data?.markCaseFiled).toEqual({ caseStatus: 'FILED', filedAt: '2026-05-11' });
		const { data } = await resolve(id);
		expect(data?.resolveCase).toMatchObject({ caseStatus: 'RESOLVED', caseSettledAmount: 900_000 });
		expect(Date.parse(data?.resolveCase.resolvedAt)).toBeGreaterThan(Date.now() - 60_000);
	});

	it('refuses a filing date in the future', async () => {
		const id = await newId();
		expect(codeOf(await file(id, addDays(toKstDate(new Date()), 1)))).toBe('BAD_REQUEST');
		expect((await get(id)).caseStatus).toBe('DRAFT');
	});

	it('refuses every change that the status does not allow', async () => {
		const draft = await newId();
		expect(codeOf(await resolve(draft))).toBe('CONFLICT');
		expect(codeOf(await close(draft))).toBe('CONFLICT');
		expect(await get(draft)).toMatchObject({ caseStatus: 'DRAFT', caseSettledAmount: null });

		await file(draft);
		expect(codeOf(await file(draft, '2026-05-12'))).toBe('CONFLICT');
		expect(codeOf(await remove(draft))).toBe('CONFLICT');
		expect(codeOf(await update(draft, { caseReportedAmount: 1 }))).toBe('CONFLICT');
		expect(await get(draft)).toMatchObject({
			caseStatus: 'FILED',
			filedAt: '2026-05-11',
			caseReportedAmount: 1_250_000,
		});

		await close(draft);
		for (const result of [await file(draft), await resolve(draft), await close(draft), await remove(draft)]) {
			expect(codeOf(result)).toBe('CONFLICT');
		}
		expect((await get(draft)).caseStatus).toBe('CLOSED');
	});

	it('lets only one of two changes at the same moment win', async () => {
		for (let i = 0; i < 5; i++) {
			const id = await newId();
			const results = await Promise.all([file(id), remove(id), update(id, { caseReportedAmount: 5 })]);
			const filed = !results[0].errors;
			const removed = !results[1].errors;
			expect(filed && removed).toBe(false);
			for (const { errors } of results) {
				if (errors) expect(['CONFLICT', 'NOT_FOUND']).toContain(errors[0].extensions.code);
			}
			const saved = await get(id);
			expect(saved?.caseStatus).toBe(removed ? undefined : filed ? 'FILED' : 'DRAFT');
		}
	});

	it('refuses the second of two changes that have read the same draft', async () => {
		const id = await newId();
		const service = api.app.get(CaseService);
		const read = service.findMine.bind(service);
		const meet = meetingPoint(2);
		const spy = vi.spyOn(service, 'findMine').mockImplementation(async (...args) => {
			const found = await read(...args);
			await meet();
			return found;
		});
		const results = await Promise.all([file(id), remove(id)]);
		spy.mockRestore();
		expect(results.map(codeOf).filter((code) => code === 'CONFLICT')).toHaveLength(1);
	});

	it('hides a removed draft', async () => {
		const id = await newId();
		expect((await remove(id)).data?.removeCase).toEqual({ _id: id, caseStatus: 'DELETE' });
		expect(await get(id)).toBeUndefined();
		const { data } = await api.gql(MINE, { input: { page: 1, limit: 50, search: {} } }, token);
		expect(data?.getMyCases.list).not.toContainEqual({ _id: id });
	});

	it('gives another member and an admin no access', async () => {
		const id = await newId();
		const attempts = (as: string) =>
			Promise.all([
				api.gql(GET, { id }, as),
				update(id, { caseReportedAmount: 1 }, as),
				file(id, '2026-05-11', as),
				remove(id, as),
				close(id, as),
				resolve(id, 1, as),
			]);
		expect(new Set((await attempts(otherToken)).map(codeOf))).toEqual(new Set(['NOT_FOUND']));
		expect(new Set((await attempts(adminToken)).map(codeOf))).toEqual(new Set(['FORBIDDEN']));
		expect(codeOf(await create({}, otherToken))).toBe('NOT_FOUND');
		expect((await get(id)).caseStatus).toBe('DRAFT');
	});

	it('filters my cases by workplace and status', async () => {
		const second = await createWorkplace();
		const [draft, filed] = [await newId({ workplaceId: second }), await newId({ workplaceId: second })];
		await file(filed);
		const mine = async (search: object) =>
			(await api.gql(MINE, { input: { page: 1, limit: 10, search } }, token)).data?.getMyCases;
		expect(await mine({ workplaceId: second })).toEqual({
			list: [{ _id: filed }, { _id: draft }],
			metaCounter: [{ total: 2 }],
		});
		expect((await mine({ workplaceId: second, caseStatus: 'FILED' })).list).toEqual([{ _id: filed }]);
	});

	it('keeps the workplace while a case is in progress', async () => {
		const id = await createWorkplace();
		const removeWorkplace = () => api.gql(WORKPLACE_REMOVE, { id }, token);
		const caseId = await newId({ workplaceId: id });
		expect(codeOf(await removeWorkplace())).toBe('CONFLICT');
		await file(caseId);
		expect(codeOf(await removeWorkplace())).toBe('CONFLICT');
		await close(caseId);
		expect((await removeWorkplace()).errors).toBeUndefined();
		expect((await get(caseId)).workplaceId).toBe(id);
	});

	describe('documents of a case', () => {
		it('attaches and detaches a document until the case is filed', async () => {
			const caseId = await newId();
			const attached = (await upload({ caseId })).data?.evidenceUploader;
			const later = (await upload()).data?.evidenceUploader;
			expect([attached.caseId, later.caseId]).toEqual([caseId, null]);

			const change = (_id: string, extra: object) => api.gql(EVIDENCE_UPDATE, { input: { _id, ...extra } }, token);
			expect((await change(later._id, { caseId })).data?.updateEvidence.caseId).toBe(caseId);
			expect((await change(later._id, { caseId: null })).data?.updateEvidence.caseId).toBeNull();

			await file(caseId);
			expect(codeOf(await change(attached._id, { caseId: null }))).toBe('CONFLICT');
			expect(codeOf(await api.gql(EVIDENCE_REMOVE, { id: attached._id }, token))).toBe('CONFLICT');
			const renamed = await change(attached._id, { evidenceTitle: 'New title', caseId });
			expect(renamed.data?.updateEvidence).toEqual({ evidenceTitle: 'New title', caseId });
			expect((await api.gql(EVIDENCE_REMOVE, { id: later._id }, token)).errors).toBeUndefined();
		});

		it("refuses another workplace, a finished case and another member's case", async () => {
			const elsewhere = await newId({ workplaceId: await createWorkplace() });
			const finished = await newId();
			await file(finished);
			await close(finished);
			const otherWorkplace = await createWorkplace(otherToken);
			const theirs = (await create({ workplaceId: otherWorkplace }, otherToken)).data?.createCase._id;
			expect(codeOf(await upload({ caseId: elsewhere }))).toBe('BAD_REQUEST');
			expect(codeOf(await upload({ caseId: finished }))).toBe('BAD_REQUEST');
			expect(codeOf(await upload({ caseId: theirs }))).toBe('NOT_FOUND');
		});

		it('keeps the documents of a removed draft without the case', async () => {
			const caseId = await newId();
			const { _id } = (await upload({ caseId })).data?.evidenceUploader ?? {};
			await remove(caseId);
			const { data } = await api.gql(EVIDENCE_UPDATE, { input: { _id, evidenceTitle: 'Kept' } }, token);
			expect(data?.updateEvidence).toEqual({ evidenceTitle: 'Kept', caseId: null });
		});
	});

	describe('getAllCasesByAdmin', () => {
		it('shows an anonymous summary', async () => {
			const place = await createWorkplace(token, { workplaceRegion: 'JEJU', workplaceIndustry: 'FISHERY' });
			const id = await newId({ workplaceId: place, caseDesc: 'Secret text' });
			const search = { caseRegion: 'JEJU', caseIndustry: 'FISHERY', caseStatus: 'DRAFT' };
			const { data } = await api.gql(ALL, { input: { page: 1, limit: 10, search } }, adminToken);
			expect(data?.getAllCasesByAdmin).toEqual({
				list: [
					{
						_id: id,
						caseStatus: 'DRAFT',
						caseTypes: CASE_INPUT.caseTypes,
						caseRegion: 'JEJU',
						caseIndustry: 'FISHERY',
						caseLanguage: 'UZ',
						caseAmountRange: 'FROM_1M_TO_3M',
						casePeriodMonths: 2,
					},
				],
				metaCounter: [{ total: 1 }],
			});
		});

		it('has no field for private data', async () => {
			const { data } = await api.gql(`{ __type(name: "CaseSummary") { fields { name } } }`);
			const names = data?.__type.fields.map(({ name }: { name: string }) => name) as string[];
			expect(names.sort()).toEqual(
				[
					'_id',
					'caseAmountRange',
					'caseIndustry',
					'caseLanguage',
					'casePeriodMonths',
					'caseRegion',
					'caseStatus',
					'caseTypes',
					'meLiked',
				].sort(),
			);
		});

		it('is for admins only', async () => {
			const input = { page: 1, limit: 10, search: {} };
			expect(codeOf(await api.gql(ALL, { input }, token))).toBe('FORBIDDEN');
			expect(codeOf(await api.gql(ALL, { input }))).toBe('UNAUTHENTICATED');
		});
	});
});
