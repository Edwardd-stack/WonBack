import { codeOf, startApi } from './api.js';

const UPDATE = `mutation ($input: MemberUpdate!) { updateMember(input: $input) { memberNick } }`;
const IMAGE = `mutation ($file: Upload!, $target: ImageTarget!) { imageUploader(file: $file, target: $target) }`;
const EVIDENCE = `mutation ($file: Upload!, $input: EvidenceInput!) { evidenceUploader(file: $file, input: $input) { _id } }`;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('public demo (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let token: string;

	beforeAll(async () => {
		process.env.DEMO_MODE = 'public';
		api = await startApi();
		token = (await api.signup('demo1')).accessToken;
	});
	afterAll(async () => {
		delete process.env.DEMO_MODE;
		await api.app.close();
	});

	it('takes no documents and no images', async () => {
		const input = {
			workplaceId: '0'.repeat(24),
			evidenceType: 'PAYSLIP',
			evidenceTitle: 'Sample',
			evidenceMaskConfirmed: true,
		};
		const document = await api.uploadFile(EVIDENCE, { input }, PNG, token);
		expect(document.errors?.[0].extensions).toEqual({ code: 'FORBIDDEN', reason: 'CLOSED_IN_DEMO' });
		expect(codeOf(await api.uploadFile(IMAGE, { target: 'MEMBER' }, PNG, token))).toBe('FORBIDDEN');
	});

	it('keeps the password and the nick of a sample account', async () => {
		const input = { memberNick: 'taken1', memberPassword: 'new-password', currentPassword: 'test-password' };
		expect(codeOf(await api.gql(UPDATE, { input }, token))).toBe('FORBIDDEN');
		expect(await api.members.countDocuments({ memberNick: 'demo1' })).toBe(1);
	});

	it('leaves everything else open', async () => {
		expect((await api.gql('{ checkAuth }', {}, token)).data).toEqual({ checkAuth: 'demo1' });
	});
});
