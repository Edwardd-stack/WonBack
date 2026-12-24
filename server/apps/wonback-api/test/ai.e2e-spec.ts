import { type AiRequest, GeminiClient } from './../src/components/ai/gemini.client.js';
import { AI_REQUESTS_PER_DAY } from './../src/libs/config.js';
import { Message } from './../src/libs/enums/common.enum.js';
import { CASE_INPUT, startApi, WORKPLACE_INPUT } from './api.js';

const EVIDENCE = `aiStatus aiData { month grossAmount netAmount wageAmount } confirmedData { month grossAmount }`;
const UPLOAD = `mutation ($file: Upload!, $input: EvidenceInput!) { evidenceUploader(file: $file, input: $input) { _id } }`;
const EXTRACT = `mutation ($id: String!) { extractEvidence(evidenceId: $id) { ${EVIDENCE} } }`;
const CONFIRM = `mutation ($input: EvidenceDataConfirmInput!) { confirmEvidenceData(input: $input) { ${EVIDENCE} } }`;
const LIST = `query { getEvidences(input: { page: 1, limit: 50, search: {} }) { list { _id ${EVIDENCE} } } }`;
const PETITION = `_id petitionContentKo petitionBackTranslation`;
const TRANSLATE = `mutation ($id: String!) { translatePetition(petitionId: $id) { ${PETITION} } }`;
const UPDATE = `mutation ($input: PetitionUpdate!) { updatePetition(input: $input) { ${PETITION} } }`;
const AGREE = `mutation { agreePrivacyConsent(input: {
	consentType: AI_OVERSEAS_TRANSFER, consentVersion: "1.0", consentLanguage: UZ
}) { _id } }`;
const WITHDRAW = `mutation { withdrawPrivacyConsent(consentType: AI_OVERSEAS_TRANSFER) { _id } }`;

/** No request leaves the computer: the client is replaced by one that remembers what it was asked. */
describe('AI help (e2e)', () => {
	const gemini = { isReady: true, generate: vi.fn<(request: AiRequest) => Promise<unknown>>() };
	let api: Awaited<ReturnType<typeof startApi>>;
	let count = 0;

	beforeAll(async () => {
		api = await startApi((builder) => builder.overrideProvider(GeminiClient).useValue(gemini));
	});
	afterAll(() => api.app.close());
	beforeEach(() => {
		gemini.isReady = true;
		gemini.generate.mockReset();
	});

	/** A new member with one document and, when asked, the consent. */
	const start = async ({ hasConsent = true, evidenceType = 'PAYSLIP' } = {}) => {
		const { accessToken: token } = await api.signup(`ai_worker${++count}`);
		const run = async (query: string, variables: object = {}) => {
			const { data, errors } = await api.gql(query, variables, token);
			return errors ? errors[0].message : Object.values(data!)[0];
		};
		if (hasConsent) await run(AGREE);
		const { _id: workplaceId } = await run(
			`mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }`,
			{ input: WORKPLACE_INPUT },
		);
		const content = Buffer.from(`%PDF-1.7 ai sample ${count}`);
		const input = { workplaceId, evidenceType, evidenceTitle: 'Sample', evidenceMaskConfirmed: true };
		const { data } = await api.uploadFile(UPLOAD, { input }, content, token);
		return { token, run, workplaceId, content, id: data!.evidenceUploader._id as string };
	};
	const newPetition = async (
		{ run, workplaceId }: Awaited<ReturnType<typeof start>>,
		petitionStory: string,
		petitionLanguage = 'UZ',
	): Promise<string> => {
		const { _id: caseId } = await run(`mutation ($input: CaseInput!) { createCase(input: $input) { _id } }`, {
			input: { ...CASE_INPUT, workplaceId },
		});
		await run(`mutation ($id: String!) { calculateWage(caseId: $id) { _id } }`, { id: caseId });
		const input = { caseId, petitionLanguage, petitionStory };
		return (await run(`mutation ($input: PetitionInput!) { createPetition(input: $input) { _id } }`, { input }))._id;
	};

	it('sends nothing without the consent, nor after it was withdrawn', async () => {
		const { run, id } = await start({ hasConsent: false });
		expect(await run(EXTRACT, { id })).toBe(Message.AI_CONSENT_REQUIRED);
		await run(AGREE);
		await run(WITHDRAW);
		expect(await run(EXTRACT, { id })).toBe(Message.AI_CONSENT_REQUIRED);
		expect(gemini.generate).not.toHaveBeenCalled();
	});

	it('says so when no key is set, and the document stays usable', async () => {
		const { run, id } = await start();
		gemini.isReady = false;
		expect(await run(EXTRACT, { id })).toBe(Message.AI_NOT_AVAILABLE);
		const confirmed = await run(CONFIRM, { input: { _id: id, data: { month: '2026-03', grossAmount: 80_000 } } });
		expect(confirmed.confirmedData).toEqual({ month: '2026-03', grossAmount: 80_000 });
	});

	it('suggests checked values and leaves the calculation to confirmed ones', async () => {
		const { run, id, content } = await start();
		gemini.generate.mockResolvedValue({ month: '2026-03', grossAmount: -5, netAmount: 70_000, wageAmount: 1 });
		expect(await run(EXTRACT, { id })).toEqual({
			aiStatus: 'DONE',
			aiData: { month: '2026-03', grossAmount: null, netAmount: 70_000, wageAmount: null },
			confirmedData: null,
		});
		const [part] = gemini.generate.mock.calls[0][0].input;
		expect(part).toEqual({ type: 'document', mime_type: 'application/pdf', data: content.toString('base64') });
	});

	it('marks a failed run and can be asked again', async () => {
		const { run, id } = await start();
		gemini.generate.mockRejectedValueOnce(new Error('network'));
		await run(EXTRACT, { id });
		expect((await run(LIST)).list[0]).toMatchObject({ aiStatus: 'FAILED', aiData: null });
		gemini.generate.mockResolvedValue({ month: '2026-03' });
		expect((await run(EXTRACT, { id })).aiStatus).toBe('DONE');
	});

	it('reads one document only once at a time', async () => {
		const { run, id } = await start();
		let finish: (value: unknown) => void = () => undefined;
		gemini.generate.mockReturnValue(new Promise((resolve) => (finish = resolve)));
		const first = run(EXTRACT, { id });
		await vi.waitFor(() => expect(gemini.generate).toHaveBeenCalled());
		expect(await run(EXTRACT, { id })).toBe(Message.AI_ALREADY_RUNNING);
		finish({ month: '2026-03' });
		expect((await first).aiStatus).toBe('DONE');
	});

	it('refuses other kinds of documents and the documents of others', async () => {
		const { run, id } = await start({ evidenceType: 'CHAT' });
		expect(await run(EXTRACT, { id })).toBe(Message.WRONG_AI_DOCUMENT);
		const other = await start();
		expect(await other.run(EXTRACT, { id })).toBe(Message.NO_DATA_FOUND);
		expect(gemini.generate).not.toHaveBeenCalled();
	});

	it('translates back without showing the original, and drops it after an edit', async () => {
		const worker = await start();
		const id = await newPetition(worker, 'Mart oyligi kam keldi');
		gemini.generate.mockResolvedValueOnce({ translation: '3월 급여가 적게 들어왔습니다.' });
		gemini.generate.mockResolvedValueOnce({ translation: 'Mart oyi maoshi kam tushdi' });
		expect(await worker.run(TRANSLATE, { id })).toEqual({
			_id: id,
			petitionContentKo: '3월 급여가 적게 들어왔습니다.',
			petitionBackTranslation: 'Mart oyi maoshi kam tushdi',
		});
		expect(JSON.stringify(gemini.generate.mock.calls[1])).not.toContain('kam keldi');

		const same = await worker.run(UPDATE, { input: { _id: id, petitionContentKo: '3월 급여가 적게 들어왔습니다.' } });
		expect(same.petitionBackTranslation).toBe('Mart oyi maoshi kam tushdi');
		const edited = await worker.run(UPDATE, { input: { _id: id, petitionContentKo: '3월 급여를 확인하고 싶습니다.' } });
		expect(edited.petitionBackTranslation).toBeNull();
	});

	it('does not send ID numbers or a Korean text', async () => {
		const worker = await start();
		const id = await newPetition(worker, 'Raqamim 900101-5123456');
		expect(await worker.run(TRANSLATE, { id })).toBe(Message.HIDE_ID_NUMBER);
		await worker.run(UPDATE, { input: { _id: id, petitionLanguage: 'KO', petitionStory: '확인' } });
		expect(await worker.run(TRANSLATE, { id })).toBe(Message.NOTHING_TO_TRANSLATE);
		expect(gemini.generate).not.toHaveBeenCalled();
	});

	it('stops at the daily limit', async () => {
		const { run, id } = await start();
		gemini.generate.mockResolvedValue({});
		for (let i = 0; i < AI_REQUESTS_PER_DAY; i++) await run(EXTRACT, { id });
		expect(await run(EXTRACT, { id })).toBe(Message.AI_LIMIT_REACHED);
		expect(gemini.generate).toHaveBeenCalledTimes(AI_REQUESTS_PER_DAY);
	});
});
