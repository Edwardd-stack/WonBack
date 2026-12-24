import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { CaseEvent } from './../src/libs/dto/case/case-event.js';
import { CASE_INPUT, codeOf, startApi, WORKPLACE_INPUT } from './api.js';

const EVENTS = `query ($input: CaseEventsInquiry!) {
	getCaseEvents(input: $input) {
		list { _id caseId actorId eventType fromStatus toStatus eventRefId createdAt }
		metaCounter { total }
	}
}`;
const UPLOAD = `mutation ($file: Upload!, $input: EvidenceInput!) {
	evidenceUploader(file: $file, input: $input) { _id }
}`;
const URL_OF = `query ($id: String!) { getEvidenceUrl(evidenceId: $id) { url } }`;

describe('case history (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let me: { _id: string; accessToken: string };
	let otherToken: string;
	let workplaceId: string;
	let events: Model<CaseEvent>;

	const run = (name: string, id: string, as = me.accessToken) =>
		api.gql(`mutation ($id: String!) { ${name}(caseId: $id) { _id } }`, { id }, as);
	const view = (id: string, as = me.accessToken) =>
		api.gql(`query ($id: String!) { getCase(caseId: $id) { _id } }`, { id }, as);
	const file = (_id: string) =>
		api.gql(
			`mutation ($input: CaseFiledInput!) { markCaseFiled(input: $input) { _id } }`,
			{ input: { _id, filedAt: '2026-05-11' } },
			me.accessToken,
		);
	const newCase = async () => {
		const query = `mutation ($input: CaseInput!) { createCase(input: $input) { _id } }`;
		const { data } = await api.gql(query, { input: { ...CASE_INPUT, workplaceId } }, me.accessToken);
		return data?.createCase._id as string;
	};
	const history = async (caseId: string, extra: object = {}, as = me.accessToken) =>
		await api.gql(EVENTS, { input: { page: 1, limit: 50, direction: 'ASC', search: { caseId, ...extra } } }, as);
	const list = async (caseId: string, extra: object = {}) =>
		(await history(caseId, extra)).data?.getCaseEvents.list as Record<string, string | null>[];

	beforeAll(async () => {
		api = await startApi();
		me = await api.signup('worker1');
		otherToken = (await api.signup('worker2')).accessToken;
		const query = `mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`;
		workplaceId = (await api.gql(query, { input: WORKPLACE_INPUT }, me.accessToken)).data?.createWorkplace._id;
		events = api.app.get<Model<CaseEvent>>(getModelToken('CaseEvent'));
	});
	afterAll(() => api.app.close());
	afterEach(() => {
		vi.useRealTimers();
	});

	it('records every change of status with who and when', async () => {
		const caseId = await newCase();
		await file(caseId);
		await run('closeCase', caseId);
		const lines = await list(caseId);
		expect(lines.map(({ fromStatus, toStatus }) => [fromStatus, toStatus])).toEqual([
			[null, 'DRAFT'],
			['DRAFT', 'FILED'],
			['FILED', 'CLOSED'],
		]);
		for (const line of lines) {
			expect(line).toMatchObject({ caseId, actorId: me._id, eventType: 'STATUS_CHANGED', eventRefId: null });
			expect(Date.parse(line.createdAt!)).toBeGreaterThan(Date.now() - 60_000);
		}
	});

	it('records nothing for a refused change or a refused view', async () => {
		const caseId = await newCase();
		await run('closeCase', caseId);
		await run('removeCase', caseId, otherToken);
		await view(caseId, otherToken);
		expect(await list(caseId)).toHaveLength(1);
	});

	it('records a view once in 10 minutes', async () => {
		const caseId = await newCase();
		const views = () => list(caseId, { eventType: 'CASE_VIEWED' });
		await view(caseId);
		await view(caseId);
		expect(await views()).toMatchObject([{ actorId: me._id, fromStatus: null, toStatus: null }]);

		vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 11 * 60_000 });
		await view(caseId);
		expect(await views()).toHaveLength(2);
	});

	it('records which document of the case was opened', async () => {
		const caseId = await newCase();
		const ids: string[] = [];
		for (const name of ['one', 'two']) {
			const input = { workplaceId, caseId, evidenceType: 'ETC', evidenceTitle: name, evidenceMaskConfirmed: true };
			const { data } = await api.uploadFile(UPLOAD, { input }, Buffer.from(`%PDF-${name}`), me.accessToken);
			ids.push(data?.evidenceUploader._id as string);
		}
		for (const id of [...ids, ids[0]]) await api.gql(URL_OF, { id }, me.accessToken);
		const lines = await list(caseId, { eventType: 'EVIDENCE_VIEWED' });
		expect(lines.map(({ eventRefId }) => eventRefId)).toEqual(ids);
	});

	it('is shown to the owner of the case only', async () => {
		const caseId = await newCase();
		expect(codeOf(await history(caseId, {}, otherToken))).toBe('NOT_FOUND');
		expect(codeOf(await history('0'.repeat(24)))).toBe('NOT_FOUND');
	});

	it('cannot be changed or deleted, not even by the server', async () => {
		const caseId = await newCase();
		const doc = await events.findOne({ caseId }).orFail();
		const change = { $set: { toStatus: 'RESOLVED' } };
		const attempts: (() => PromiseLike<unknown>)[] = [
			() => events.updateOne({ caseId }, change),
			() => events.updateMany({ caseId }, change),
			() => events.findOneAndUpdate({ caseId }, change),
			() => events.findByIdAndUpdate(doc._id, change),
			() => events.replaceOne({ caseId }, {}),
			() => events.findOneAndReplace({ caseId }, {}),
			() => events.deleteOne({ caseId }),
			() => events.deleteMany({ caseId }),
			() => events.findOneAndDelete({ caseId }),
			() => events.findByIdAndDelete(doc._id),
			() => events.bulkWrite([{ deleteMany: { filter: { caseId } } }]),
			() => doc.set({ toStatus: 'RESOLVED' }).save(),
			() => doc.deleteOne(),
			() => doc.updateOne(change),
		];
		for (const attempt of attempts) {
			await expect((async () => await attempt())(), attempt.toString()).rejects.toThrow('append-only');
		}
		expect(await list(caseId)).toMatchObject([{ fromStatus: null, toStatus: 'DRAFT' }]);
	});
});
