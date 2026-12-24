import { JwtService } from '@nestjs/jwt';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, startApi } from './api.js';

const LOGIN = `mutation ($input: LoginInput!) { login(input: $input) { memberNick memberPhone accessToken } }`;
const CHECK = `{ checkAuth }`;

describe('signup, login and tokens (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	const login = (memberNick: string, memberPassword = 'test-password') =>
		api.gql(LOGIN, { input: { memberNick, memberPassword } });

	beforeAll(async () => {
		api = await startApi();
	});
	afterAll(() => api.app.close());

	it('signs up a USER and returns a working token', async () => {
		const { data } = await api.trySignup('worker1', { memberPhone: '010-1234-5678' });
		expect(data?.signup).toMatchObject({ memberNick: 'worker1', memberType: 'USER', memberPhone: '01012345678' });
		expect((await api.gql(CHECK, {}, data?.signup.accessToken)).data).toEqual({ checkAuth: 'worker1' });
	});

	it('stores a hash, the confirmation time and no plain password', async () => {
		const member = await api.members.findOne({ memberNick: 'worker1' }).select('+memberPassword').lean();
		expect(member?.memberPassword).toMatch(/^\$2[aby]\$10\$/);
		expect(member?.memberAdultConfirmedAt).toBeInstanceOf(Date);
	});

	it('puts no personal data in the token', async () => {
		const { accessToken } = await api.signup('worker2');
		const payload = api.app.get(JwtService, { strict: false }).decode<object>(accessToken);
		expect(Object.keys(payload).toSorted()).toEqual(['exp', 'iat', 'sub', 'version']);
	});

	it('accepts AGENT but refuses ADMIN', async () => {
		expect((await api.trySignup('agent1', { memberType: 'AGENT' })).data?.signup.memberType).toBe('AGENT');
		expect(codeOf(await api.trySignup('admin1', { memberType: 'ADMIN' }))).toBe('BAD_REQUEST');
		expect(await api.members.countDocuments({ memberType: MemberType.ADMIN })).toBe(0);
	});

	it('refuses signup without the 18+ confirmation', async () => {
		const result = await api.trySignup('young1', { memberAdultConfirmed: false });
		expect(codeOf(result)).toBe('BAD_REQUEST');
		expect(result.errors?.[0].message).toContain('18');
	});

	it.each([
		['a short nick', { memberNick: 'ab' }],
		['a nick with a space', { memberNick: 'a b c' }],
		['a short password', { memberPassword: '1234567' }],
		['a password that bcrypt would cut', { memberPassword: '가'.repeat(25) }],
		['a wrong phone', { memberPhone: '12345' }],
	])('refuses %s', async (_, extra) => {
		expect(codeOf(await api.trySignup('valid1', extra))).toBe('BAD_REQUEST');
	});

	it('refuses a used nick and a used phone, also when sent together', async () => {
		expect(codeOf(await api.trySignup('worker1'))).toBe('CONFLICT');
		expect(codeOf(await api.trySignup('other1', { memberPhone: '01012345678' }))).toBe('CONFLICT');

		const results = await Promise.all([1, 2, 3].map(() => api.trySignup('race1')));
		expect(results.filter((r) => r.data)).toHaveLength(1);
	});

	it('logs in, and answers a wrong nick and a wrong password the same way', async () => {
		expect((await login('worker1')).data?.login).toMatchObject({ memberPhone: '01012345678' });

		const wrongPassword = await login('worker1', 'wrong-password');
		const wrongNick = await login('nobody', 'wrong-password');
		expect(wrongPassword.errors?.[0].extensions).toEqual({
			code: 'UNAUTHENTICATED',
			reason: 'WRONG_NICK_OR_PASSWORD',
		});
		expect(wrongNick.errors?.[0].message).toBe(wrongPassword.errors?.[0].message);
	});

	it('refuses a missing, broken or foreign token', async () => {
		const foreign = await new JwtService().signAsync({ sub: '0'.repeat(24), version: 0 }, { secret: 'other' });
		for (const token of [undefined, 'broken', foreign]) {
			expect(codeOf(await api.gql(CHECK, {}, token))).toBe('UNAUTHENTICATED');
		}
	});

	it('stops a blocked member at once, token included', async () => {
		const { accessToken } = await api.signup('blocked1');
		await api.members.updateOne({ memberNick: 'blocked1' }, { memberStatus: 'BLOCK' });

		expect(codeOf(await api.gql(CHECK, {}, accessToken))).toBe('UNAUTHENTICATED');
		expect(codeOf(await login('blocked1'))).toBe('FORBIDDEN');
		// Only someone who knows the password learns about the block.
		expect(codeOf(await login('blocked1', 'wrong-password'))).toBe('UNAUTHENTICATED');
	});

	it('hides unexpected errors from the client', async () => {
		vi.spyOn(api.members, 'create').mockRejectedValueOnce(new Error('secret database detail'));
		const result = await api.trySignup('crash1');
		expect(codeOf(result)).toBe('INTERNAL_SERVER_ERROR');
		expect(JSON.stringify(result)).not.toContain('secret');
	});
});
