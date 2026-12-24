import { MemberType } from './../src/libs/enums/member.enum.js';
import { codeOf, startApi } from './api.js';

const FIELDS = `_id noticeCategory noticeStatus noticeLanguage noticeTitle noticeContent`;
const CREATE = `mutation ($input: NoticeInput!) { createNoticeByAdmin(input: $input) { ${FIELDS} } }`;
const UPDATE = `mutation ($input: NoticeUpdate!) { updateNoticeByAdmin(input: $input) { ${FIELDS} } }`;
const REMOVE = `mutation ($id: String!) { removeNoticeByAdmin(noticeId: $id) { noticeStatus } }`;
const LIST = `query ($input: NoticesInquiry!) { getNotices(input: $input) { list { ${FIELDS} } metaCounter { total } } }`;

const NOTICE = {
	noticeCategory: 'FAQ',
	noticeLanguage: 'KO',
	noticeTitle: '근무 기록은 누가 볼 수 있나요?',
	noticeContent: '본인만 볼 수 있습니다.',
};

describe('notices (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let admin: string;
	let user: string;

	const create = async (extra: object = {}) =>
		(await api.gql(CREATE, { input: { ...NOTICE, ...extra } }, admin)).data?.createNoticeByAdmin;
	const list = async (search: object = {}, token?: string) =>
		(await api.gql(LIST, { input: { page: 1, limit: 50, search } }, token)).data?.getNotices;
	const idsOf = (notices: { list: { _id: string }[] }) => notices.list.map(({ _id }) => _id);

	beforeAll(async () => {
		api = await startApi();
		admin = (await api.signup('boss', MemberType.ADMIN)).accessToken;
		user = (await api.signup('worker')).accessToken;
	});
	afterAll(() => api.app.close());

	it('is not shown before an admin activates it', async () => {
		const notice = await create();
		expect(notice).toMatchObject({ ...NOTICE, noticeStatus: 'HOLD' });
		for (const token of [undefined, user]) {
			expect(idsOf(await list({}, token))).not.toContain(notice._id);
			expect(idsOf(await list({ noticeStatus: 'HOLD' }, token))).not.toContain(notice._id);
		}
		expect(idsOf(await list({ noticeStatus: 'HOLD' }, admin))).toContain(notice._id);

		await api.gql(UPDATE, { input: { _id: notice._id, noticeStatus: 'ACTIVE' } }, admin);
		expect(idsOf(await list())).toContain(notice._id);
	});

	it('is found by category and language', async () => {
		const { _id } = await create({ noticeStatus: 'ACTIVE', noticeCategory: 'TERMS', noticeLanguage: 'UZ' });
		expect(await list({ noticeCategory: 'TERMS', noticeLanguage: 'UZ' })).toMatchObject({
			list: [{ _id }],
			metaCounter: [{ total: 1 }],
		});
		expect(idsOf(await list({ noticeCategory: 'TERMS', noticeLanguage: 'KO' }))).toEqual([]);
	});

	it('disappears for everyone when it is removed', async () => {
		const { _id } = await create({ noticeStatus: 'ACTIVE' });
		expect((await api.gql(REMOVE, { id: _id }, admin)).data?.removeNoticeByAdmin.noticeStatus).toBe('DELETE');
		expect(idsOf(await list())).not.toContain(_id);
		expect(idsOf(await list({}, admin))).not.toContain(_id);
		expect(codeOf(await api.gql(UPDATE, { input: { _id, noticeStatus: 'ACTIVE' } }, admin))).toBe('NOT_FOUND');
		expect(codeOf(await api.gql(REMOVE, { id: _id }, admin))).toBe('NOT_FOUND');
	});

	it('checks its input', async () => {
		for (const wrong of [{ noticeTitle: ' ' }, { noticeContent: '' }, { noticeStatus: 'DELETE' }]) {
			expect(codeOf(await api.gql(CREATE, { input: { ...NOTICE, ...wrong } }, admin))).toBe('BAD_REQUEST');
		}
	});

	it('is written by admins only', async () => {
		const { _id } = await create();
		expect(codeOf(await api.gql(CREATE, { input: NOTICE }, user))).toBe('FORBIDDEN');
		expect(codeOf(await api.gql(UPDATE, { input: { _id } }, user))).toBe('FORBIDDEN');
		expect(codeOf(await api.gql(REMOVE, { id: _id }, user))).toBe('FORBIDDEN');
		expect(codeOf(await api.gql(CREATE, { input: NOTICE }))).toBe('UNAUTHENTICATED');
	});
});
