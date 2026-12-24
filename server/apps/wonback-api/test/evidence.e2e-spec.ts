import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import request from 'supertest';
import type { Evidence } from './../src/libs/dto/evidence/evidence.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, startApi, WORKPLACE_INPUT } from './api.js';

const EVIDENCE = `_id workplaceId evidenceType evidenceTitle evidenceMime evidenceSize evidenceHash
	evidenceMaskConfirmedAt evidenceDate`;
const UPLOAD = `mutation ($file: Upload!, $input: EvidenceInput!) {
	evidenceUploader(file: $file, input: $input) { ${EVIDENCE} }
}`;
const UPDATE = `mutation ($input: EvidenceUpdate!) { updateEvidence(input: $input) { ${EVIDENCE} } }`;
const REMOVE = `mutation ($id: String!) { removeEvidence(evidenceId: $id) { _id } }`;
const LIST = `query ($input: EvidencesInquiry!) { getEvidences(input: $input) { list { _id } metaCounter { total } } }`;
const URL_OF = `query ($id: String!) { getEvidenceUrl(evidenceId: $id) { url expiresAt } }`;

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
let count = 0;
/** Every call gives another file, because the same file is refused. */
const newPdf = () => Buffer.from(`%PDF-1.7 sample ${++count}`);

describe('evidences (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let token: string;
	let otherToken: string;
	let workplaceId: string;

	const createWorkplace = async (as: string) => {
		const query = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;
		return (await api.gql(query, { input: WORKPLACE_INPUT }, as)).data?.createWorkplace._id as string;
	};
	const upload = (content = newPdf(), extra: object = {}, as: string | undefined = token) => {
		const input = {
			workplaceId,
			evidenceType: 'PAYSLIP',
			evidenceTitle: 'March payslip',
			evidenceMaskConfirmed: true,
			...extra,
		};
		return api.uploadFile(UPLOAD, { input }, content, as);
	};
	const newId = async () => (await upload()).data?.evidenceUploader._id as string;
	const linkOf = async (id: string, as = token) => (await api.gql(URL_OF, { id }, as)).data?.getEvidenceUrl;
	const open = (path: string) => request(api.app.getHttpServer()).get(`/${path}`);
	const savedFiles = () => readdirSync(process.env.EVIDENCE_DIR!);
	const list = async (search: object = {}, as = token) =>
		(await api.gql(LIST, { input: { page: 1, limit: 50, search } }, as)).data?.getEvidences;

	beforeAll(async () => {
		api = await startApi();
		token = (await api.signup('worker1')).accessToken;
		otherToken = (await api.signup('worker2')).accessToken;
		workplaceId = await createWorkplace(token);
	});
	afterAll(() => api.app.close());
	afterEach(() => {
		vi.useRealTimers();
	});

	it('saves a document with the hash and type that the server finds', async () => {
		const content = newPdf();
		const { data } = await upload(content, { evidenceDate: '2026-03-10' });
		expect(data?.evidenceUploader).toMatchObject({
			workplaceId,
			evidenceType: 'PAYSLIP',
			evidenceMime: 'application/pdf',
			evidenceSize: content.length,
			evidenceHash: createHash('sha256').update(content).digest('hex'),
			evidenceDate: '2026-03-10',
		});
		expect(Date.parse(data?.evidenceUploader.evidenceMaskConfirmedAt)).toBeGreaterThan(Date.now() - 60_000);
	});

	it('does not show where the file is kept, and the public folder does not serve it', async () => {
		await upload();
		const { errors } = await api.gql(`{ __type(name: "Evidence") { fields { name } } }`).then((result) => {
			const names = result.data?.__type.fields.map(({ name }: { name: string }) => name) as string[];
			expect(names).not.toContain('evidenceFileKey');
			return result;
		});
		expect(errors).toBeUndefined();
		for (const file of savedFiles()) await open(`uploads/${file}`).expect(404);
	});

	it.each([
		['ID numbers not confirmed as hidden', newPdf(), { evidenceMaskConfirmed: false }, 'BAD_REQUEST'],
		['a web page', Buffer.from('<script>alert(1)</script>'), {}, 'BAD_REQUEST'],
		['an empty file', Buffer.alloc(0), {}, 'BAD_REQUEST'],
		['a file over 10 MB', Buffer.concat([PNG, Buffer.alloc(10 * 1024 * 1024)]), {}, 'BAD_REQUEST'],
		['a blank title', newPdf(), { evidenceTitle: ' ' }, 'BAD_REQUEST'],
		['a day that does not exist', newPdf(), { evidenceDate: '2026-02-30' }, 'BAD_REQUEST'],
		['an unknown workplace', newPdf(), { workplaceId: '0'.repeat(24) }, 'NOT_FOUND'],
	])('refuses %s and keeps no file', async (_, content, extra, code) => {
		const before = savedFiles().length;
		expect(codeOf(await upload(content, extra))).toBe(code);
		expect(savedFiles()).toHaveLength(before);
	});

	it("refuses a guest, an admin and another member's workplace", async () => {
		const admin = await api.signup('boss', MemberType.ADMIN);
		const before = savedFiles().length;
		expect(codeOf(await api.uploadFile(UPLOAD, { input: {} }, newPdf()))).toBeDefined();
		expect(codeOf(await upload(newPdf(), {}, admin.accessToken))).toBe('FORBIDDEN');
		expect(codeOf(await upload(newPdf(), {}, otherToken))).toBe('NOT_FOUND');
		expect(savedFiles()).toHaveLength(before);
	});

	it('refuses the same file twice, also when both arrive together', async () => {
		const content = newPdf();
		const before = savedFiles().length;
		const results = await Promise.all([upload(content), upload(content), upload(content)]);
		expect(results.map(codeOf).filter((code) => code === 'CONFLICT')).toHaveLength(2);
		expect(savedFiles()).toHaveLength(before + 1);
	});

	it('lets two members keep the same file, and a removed file be uploaded again', async () => {
		const content = newPdf();
		const first = (await upload(content)).data?.evidenceUploader._id as string;
		const theirs = await upload(content, { workplaceId: await createWorkplace(otherToken) }, otherToken);
		expect(theirs.errors).toBeUndefined();
		await api.gql(REMOVE, { id: first }, token);
		expect((await upload(content)).errors).toBeUndefined();
	});

	it('changes only the sent fields', async () => {
		const id = (await upload(newPdf(), { evidenceDate: '2026-03-10' })).data?.evidenceUploader._id;
		const { data } = await api.gql(UPDATE, { input: { _id: id, evidenceTitle: 'April payslip' } }, token);
		expect(data?.updateEvidence).toMatchObject({
			evidenceTitle: 'April payslip',
			evidenceType: 'PAYSLIP',
			evidenceDate: '2026-03-10',
		});
		const cleared = await api.gql(UPDATE, { input: { _id: id, evidenceDate: null } }, token);
		expect(cleared.data?.updateEvidence).toMatchObject({ evidenceTitle: 'April payslip', evidenceDate: null });
	});

	it('gives another member the same answer as for an unknown id', async () => {
		const id = await newId();
		for (const evidenceId of [id, '0'.repeat(24)]) {
			expect(codeOf(await api.gql(URL_OF, { id: evidenceId }, otherToken))).toBe('NOT_FOUND');
			expect(codeOf(await api.gql(REMOVE, { id: evidenceId }, otherToken))).toBe('NOT_FOUND');
			const input = { _id: evidenceId, evidenceTitle: 'Mine' };
			expect(codeOf(await api.gql(UPDATE, { input }, otherToken))).toBe('NOT_FOUND');
		}
		expect((await list({}, otherToken)).list).not.toContainEqual({ _id: id });
	});

	it('filters the list by workplace and type', async () => {
		const second = await createWorkplace(token);
		const id = (await upload(newPdf(), { workplaceId: second, evidenceType: 'CONTRACT' })).data?.evidenceUploader._id;
		expect(await list({ workplaceId: second })).toEqual({ list: [{ _id: id }], metaCounter: [{ total: 1 }] });
		expect((await list({ workplaceId: second, evidenceType: 'PAYSLIP' })).list).toEqual([]);
	});

	describe('the link', () => {
		it('opens the file without a login and is not cached', async () => {
			const content = newPdf();
			const id = (await upload(content)).data?.evidenceUploader._id as string;
			const res = await open((await linkOf(id)).url).expect(200);
			expect(res.body).toEqual(content);
			expect(res.headers).toMatchObject({
				'content-type': 'application/pdf',
				'cache-control': 'private, no-store',
				'referrer-policy': 'no-referrer',
				'x-content-type-options': 'nosniff',
			});
		});

		it('stops working after 5 minutes', async () => {
			const { url, expiresAt } = await linkOf(await newId());
			expect(Date.parse(expiresAt) - Date.now()).toBeLessThanOrEqual(5 * 60_000);
			vi.useFakeTimers({ toFake: ['Date'], now: Date.parse(expiresAt) - 1000 });
			await open(url).expect(200);
			vi.setSystemTime(Date.parse(expiresAt));
			await open(url).expect(404);
		});

		it('does not open another document or a later time', async () => {
			const [mine, other] = [await newId(), await newId()];
			const { url, expiresAt } = await linkOf(mine);
			await open(url.replace(mine, other)).expect(404);
			await open(url.replace(String(Date.parse(expiresAt)), String(Date.parse(expiresAt) + 60_000))).expect(404);
			await open(url.split('?')[0]).expect(404);
			await open(url.replace(mine, 'not-an-id')).expect(404);
		});

		it('stops working when the document is removed, and the file is erased', async () => {
			const id = await newId();
			const { url } = await linkOf(id);
			const model = api.app.get<Model<Evidence>>(getModelToken('Evidence'));
			const saved = await model.findById(id).lean<Evidence>();
			expect(savedFiles()).toContain(saved?.evidenceFileKey);

			await api.gql(REMOVE, { id }, token);
			await open(url).expect(404);
			expect(savedFiles()).not.toContain(saved?.evidenceFileKey);
			expect(await linkOf(id)).toBeUndefined();
		});
	});
});
