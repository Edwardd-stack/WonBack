import { readdirSync } from 'node:fs';
import request from 'supertest';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, type GqlResult, startApi } from './api.js';

const MEMBER = `_id memberNick memberType memberStatus memberPhone memberFullName memberLanguage memberDesc memberImage accessToken`;
const GET = `query ($id: String!) { getMember(memberId: $id) { ${MEMBER} } }`;
const UPDATE = `mutation ($input: MemberUpdate!) { updateMember(input: $input) { ${MEMBER} } }`;
const LIST = `query ($input: MembersInquiry!) {
	getAllMembersByAdmin(input: $input) { list { ${MEMBER} } metaCounter { total } }
}`;
const ADMIN_UPDATE = `mutation ($input: MemberUpdateByAdmin!) {
	updateMemberByAdmin(input: $input) { memberNick memberStatus memberPhone }
}`;
const LOGIN = `mutation ($input: LoginInput!) { login(input: $input) { accessToken } }`;
const UPLOAD = `mutation ($file: Upload!, $target: ImageTarget!) { imageUploader(file: $file, target: $target) }`;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

describe('members (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let admin: Awaited<ReturnType<typeof api.signup>>;

	beforeAll(async () => {
		api = await startApi();
		admin = await api.signup('boss', MemberType.ADMIN);
	});
	afterAll(() => api.app.close());

	describe('getMember', () => {
		it('shows members their own data', async () => {
			const me = await api.signup('owner1');
			const { data } = await api.gql(GET, { id: me._id }, me.accessToken);
			expect(data?.getMember).toMatchObject({ memberNick: 'owner1', memberPhone: me.memberPhone });
		});

		it('gives a guest, another member and an admin the same answer as for an unknown id', async () => {
			const target = await api.signup('private1');
			const other = await api.signup('other1');
			const unknown = await api.gql(GET, { id: '0'.repeat(24) });
			for (const token of [undefined, 'broken', other.accessToken, admin.accessToken]) {
				expect(await api.gql(GET, { id: target._id }, token)).toEqual(unknown);
			}
			expect(codeOf(unknown)).toBe('NOT_FOUND');
		});

		it('refuses a broken id', async () => {
			expect(codeOf(await api.gql(GET, { id: 'x' }))).toBe('BAD_REQUEST');
		});
	});

	describe('updateMember', () => {
		it('changes only the sent fields', async () => {
			const me = await api.signup('update1');
			const input = { memberFullName: 'Test Worker', memberPhone: '010-9999-0001' };
			const { data } = await api.gql(UPDATE, { input }, me.accessToken);
			expect(data?.updateMember).toMatchObject({
				memberNick: 'update1',
				memberLanguage: 'UZ',
				memberFullName: 'Test Worker',
				memberPhone: '01099990001',
			});
		});

		it('has no way to change role, status or another member', async () => {
			const me = await api.signup('update2');
			for (const field of [{ memberType: 'ADMIN' }, { memberStatus: 'BLOCK' }, { _id: admin._id }]) {
				const result = await api.gql(UPDATE, { input: { memberDesc: 'x', ...field } }, me.accessToken);
				expect(codeOf(result)).toBe('BAD_USER_INPUT');
			}
		});

		it('refuses null for required fields, and clears optional ones', async () => {
			const me = await api.signup('update3');
			for (const field of ['memberNick', 'memberPhone', 'memberPassword', 'memberLanguage', 'memberImage']) {
				expect(codeOf(await api.gql(UPDATE, { input: { [field]: null } }, me.accessToken))).toBe('BAD_REQUEST');
			}
			await api.gql(UPDATE, { input: { memberDesc: 'hello' } }, me.accessToken);
			const { data } = await api.gql(UPDATE, { input: { memberDesc: null } }, me.accessToken);
			expect(data?.updateMember.memberDesc).toBeNull();
		});

		it('refuses a used nick and an image from another site', async () => {
			const me = await api.signup('update4');
			expect(codeOf(await api.gql(UPDATE, { input: { memberNick: 'boss' } }, me.accessToken))).toBe('CONFLICT');
			const image = { memberImage: 'https://example.com/a.png' };
			expect(codeOf(await api.gql(UPDATE, { input: image }, me.accessToken))).toBe('BAD_REQUEST');
		});

		it('needs the current password for a new one, then ends the old tokens', async () => {
			const me = await api.signup('update5');
			const input = { memberPassword: 'new-password' };
			expect(codeOf(await api.gql(UPDATE, { input }, me.accessToken))).toBe('FORBIDDEN');

			const { data } = await api.gql(UPDATE, { input: { ...input, currentPassword: 'test-password' } }, me.accessToken);
			expect(codeOf(await api.gql('{ checkAuth }', {}, me.accessToken))).toBe('UNAUTHENTICATED');
			expect((await api.gql('{ checkAuth }', {}, data?.updateMember.accessToken)).data?.checkAuth).toBe('update5');

			const login = (memberPassword: string) => api.gql(LOGIN, { input: { memberNick: 'update5', memberPassword } });
			expect(codeOf(await login('test-password'))).toBe('UNAUTHENTICATED');
			expect((await login('new-password')).data).toBeTruthy();
		});
	});

	describe('admin', () => {
		const list = (search: object, extra: object = {}, token = admin.accessToken) =>
			api.gql(LIST, { input: { page: 1, limit: 2, search, ...extra } }, token);

		it('lists members by page without private fields', async () => {
			for (const nick of ['list_a', 'list_b', 'list_c']) await api.signup(nick);
			const first = await list({ text: 'LIST_' }, { sort: 'createdAt', direction: 'ASC' });
			const second = await list({ text: 'LIST_' }, { sort: 'createdAt', direction: 'ASC', page: 2 });
			const nicks = [first, second].flatMap((r) => r.data?.getAllMembersByAdmin.list.map((m: any) => m.memberNick));

			expect(nicks).toEqual(['list_a', 'list_b', 'list_c']);
			expect(first.data?.getAllMembersByAdmin.metaCounter).toEqual([{ total: 3 }]);
			expect(first.data?.getAllMembersByAdmin.list[0]).toMatchObject({ memberPhone: null, memberFullName: null });
		});

		it('treats search text as text, and limits page size and sort fields', async () => {
			expect((await list({ text: '.*' })).data?.getAllMembersByAdmin.metaCounter).toEqual([{ total: 0 }]);
			expect(codeOf(await list({}, { limit: 1000 }))).toBe('BAD_REQUEST');
			expect(codeOf(await list({}, { sort: 'memberPassword' }))).toBe('BAD_REQUEST');
		});

		it('is closed to guests, USER and AGENT', async () => {
			const user = await api.signup('plain1');
			const agent = await api.signup('agent1', MemberType.AGENT);
			expect(codeOf(await api.gql(LIST, { input: { page: 1, limit: 1, search: {} } }))).toBe('UNAUTHENTICATED');
			for (const { accessToken } of [user, agent]) {
				expect(codeOf(await list({}, {}, accessToken))).toBe('FORBIDDEN');
				const input = { _id: admin._id, memberStatus: 'BLOCK' };
				expect(codeOf(await api.gql(ADMIN_UPDATE, { input }, accessToken))).toBe('FORBIDDEN');
			}
		});

		it('blocks and restores a member, but not themself', async () => {
			const target = await api.signup('target1');
			const setStatus = (_id: string, memberStatus: string) =>
				api.gql(ADMIN_UPDATE, { input: { _id, memberStatus } }, admin.accessToken);

			expect((await setStatus(target._id, 'BLOCK')).data?.updateMemberByAdmin).toEqual({
				memberNick: 'target1',
				memberStatus: 'BLOCK',
				memberPhone: null,
			});
			expect(codeOf(await api.gql('{ checkAuth }', {}, target.accessToken))).toBe('UNAUTHENTICATED');
			await setStatus(target._id, 'ACTIVE');
			expect((await api.gql('{ checkAuth }', {}, target.accessToken)).data?.checkAuth).toBe('target1');
			expect(codeOf(await setStatus(admin._id, 'BLOCK'))).toBe('FORBIDDEN');
		});
	});

	describe('imageUploader', () => {
		const upload = async (content: Buffer, target = 'MEMBER', token: string | null = admin.accessToken) => {
			const req = request(api.app.getHttpServer())
				.post('/graphql')
				.set('apollo-require-preflight', 'true')
				.field('operations', JSON.stringify({ query: UPLOAD, variables: { file: null, target } }))
				.field('map', JSON.stringify({ 0: ['variables.file'] }))
				.attach('0', content, { filename: '../../evil.png', contentType: 'image/png' });
			if (token) void req.set('Authorization', `Bearer ${token}`);
			return (await req).body as GqlResult;
		};
		const savedFiles = () => readdirSync(process.env.UPLOAD_DIR!, { recursive: true }).length;

		it('saves an image under a new name, serves it and accepts it as a profile image', async () => {
			const path = (await upload(PNG)).data?.imageUploader as string;
			expect(path).toMatch(/^uploads\/member\/[\w-]{36}\.png$/);

			const res = await request(api.app.getHttpServer()).get(`/${path}`).expect(200);
			expect(res.body).toEqual(PNG);
			expect(res.headers['x-content-type-options']).toBe('nosniff');

			const { data } = await api.gql(UPDATE, { input: { memberImage: path } }, admin.accessToken);
			expect(data?.updateMember.memberImage).toBe(path);
		});

		it('saves nothing for a guest, a fake image, a large file or an unknown target', async () => {
			const before = savedFiles();
			expect(codeOf(await upload(PNG, 'MEMBER', null))).toBe('UNAUTHENTICATED');
			expect(codeOf(await upload(Buffer.from('<script>alert(1)</script>')))).toBe('BAD_REQUEST');
			expect(codeOf(await upload(Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)])))).toBe('BAD_REQUEST');
			expect(codeOf(await upload(PNG, '../../etc'))).toBe('BAD_USER_INPUT');
			expect(savedFiles()).toBe(before);
		});
	});
});
