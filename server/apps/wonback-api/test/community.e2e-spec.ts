import { Message } from './../src/libs/enums/common.enum.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { AGENT_INPUT, startApi } from './api.js';

const ARTICLE = `_id articleLanguage articleCategory articleStatus articleTitle articleContent articleLikes articleComments isMine meLiked
	writer { name memberType agentId }`;
const COMMENT = '_id commentContent isMine writer { name memberType agentId }';
const INPUT = {
	articleCategory: 'QUESTION',
	articleLanguage: 'UZ',
	articleTitle: 'Night work',
	articleContent: 'From what time does it count? (22:00)',
};

describe('community (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let writer: string;
	let reader: string;
	let admin: string;

	const run = async (query: string, variables: object, token?: string) => {
		const { data, errors } = await api.gql(query, variables, token);
		return { value: data ? Object.values(data)[0] : null, error: errors?.[0].message };
	};
	const create = (token: string, fields: object = {}) =>
		run(
			`mutation ($input: BoardArticleInput!) { createBoardArticle(input: $input) { ${ARTICLE} } }`,
			{ input: { ...INPUT, ...fields } },
			token,
		);
	const update = (token: string, input: object) =>
		run(
			`mutation ($input: BoardArticleUpdate!) { updateBoardArticle(input: $input) { ${ARTICLE} } }`,
			{ input },
			token,
		);
	const byId =
		(name: string, kind = 'mutation') =>
		(id: string, token?: string) =>
			run(`${kind} ($id: String!) { ${name}(articleId: $id) { ${ARTICLE} } }`, { id }, token);
	const get = byId('getBoardArticle', 'query');
	const remove = byId('removeBoardArticle');
	const like = byId('likeTargetBoardArticle');
	const list = async (search: object, token?: string, extra: object = {}) =>
		(
			await run(
				`query ($input: BoardArticlesInquiry!) { getBoardArticles(input: $input) { list { ${ARTICLE} } metaCounter { total } } }`,
				{ input: { page: 1, limit: 20, search, ...extra } },
				token,
			)
		).value;
	const hide = (articleStatus: string, _id: string, token: string) =>
		run(
			`mutation ($input: BoardArticleStatusInput!) { updateBoardArticleByAdmin(input: $input) { ${ARTICLE} } }`,
			{ input: { _id, articleStatus } },
			token,
		);
	const comment = (token: string, articleId: string, commentContent = 'From 22:00 to 06:00') =>
		run(
			`mutation ($input: CommentInput!) { createComment(input: $input) { ${COMMENT} } }`,
			{ input: { articleId, commentContent } },
			token,
		);
	const comments = (articleId: string, token?: string) =>
		run(
			`query ($input: CommentsInquiry!) { getComments(input: $input) { list { ${COMMENT} } metaCounter { total } } }`,
			{ input: { page: 1, limit: 20, search: { articleId } } },
			token,
		);
	const removeComment = (id: string, token: string, name = 'removeComment') =>
		run(`mutation ($id: String!) { ${name}(commentId: $id) { ${COMMENT} } }`, { id }, token);
	const notified = async (token: string) =>
		(
			await run(
				'query { getNotifications(input: { page: 1, limit: 50, search: {} }) { list { notificationType notificationRefId } } }',
				{},
				token,
			)
		).value.list;

	beforeAll(async () => {
		api = await startApi();
		writer = (await api.signup('writer')).accessToken;
		reader = (await api.signup('reader')).accessToken;
		admin = (await api.signup('board_admin', MemberType.ADMIN)).accessToken;
	});
	afterAll(() => api.app.close());

	it('shows an article to everyone, with the nick only', async () => {
		const { value } = await create(writer);
		expect(value).toMatchObject({ ...INPUT, isMine: true, articleLikes: 0 });
		const seen = (await get(value._id)).value;
		expect(seen).toMatchObject({ isMine: false, meLiked: false });
		expect(seen.writer).toEqual({ name: 'writer', memberType: 'USER', agentId: null });
	});

	it('leaves guides and news to admins', async () => {
		expect((await create(writer, { articleCategory: 'GUIDE' })).error).toBe(Message.NOT_ALLOWED_REQUEST);
		const { value } = await create(writer);
		expect((await update(writer, { _id: value._id, articleCategory: 'NEWS' })).error).toBe(Message.NOT_ALLOWED_REQUEST);
		expect((await create(admin, { articleCategory: 'GUIDE' })).value.writer.memberType).toBe('ADMIN');
	});

	it('refuses ID numbers in public texts', async () => {
		expect((await create(writer, { articleContent: 'My number is 900101-5123456' })).error).toBe(
			Message.HIDE_ID_NUMBER,
		);
		const { value } = await create(writer);
		expect((await update(writer, { _id: value._id, articleTitle: '9001015123456' })).error).toBe(
			Message.HIDE_ID_NUMBER,
		);
		expect((await comment(reader, value._id, '900101 5123456')).error).toBe(Message.HIDE_ID_NUMBER);
	});

	it('finds articles by category, by the text itself and by writer', async () => {
		const { value } = await create(writer, { articleCategory: 'FREE', articleTitle: 'Bus to work (Asan)' });
		expect((await list({ text: 'work (asan)' })).list).toEqual([expect.objectContaining({ _id: value._id })]);
		expect((await list({ text: '.*' })).list).toHaveLength(0);
		expect((await list({ articleCategory: 'FREE' })).metaCounter[0].total).toBe(1);
		expect((await list({ isMine: true })).list).toHaveLength(0);
		expect((await list({ isMine: true }, reader)).list).toHaveLength(0);
		expect((await list({ isMine: true }, writer)).list.length).toBeGreaterThan(1);
	});

	it('lets only the writer change or remove an article', async () => {
		const { _id } = (await create(writer)).value;
		expect((await update(reader, { _id, articleTitle: 'x' })).error).toBe(Message.NO_DATA_FOUND);
		expect((await update(admin, { _id, articleTitle: 'x' })).error).toBe(Message.NO_DATA_FOUND);
		expect((await remove(_id, reader)).error).toBe(Message.NO_DATA_FOUND);
		expect((await update(writer, { _id, articleTitle: 'Better title' })).value.articleTitle).toBe('Better title');
		await remove(_id, writer);
		expect((await get(_id, writer)).error).toBe(Message.NO_DATA_FOUND);
		expect((await hide('ACTIVE', _id, admin)).error).toBe(Message.NO_DATA_FOUND);
	});

	it('counts a like once and tells the writer once', async () => {
		const { _id } = (await create(writer)).value;
		expect((await like(_id, reader)).value).toMatchObject({ articleLikes: 1, meLiked: true });
		expect((await like(_id, reader)).value).toMatchObject({ articleLikes: 0, meLiked: false });
		await like(_id, reader);
		await like(_id, writer);
		expect((await list({}, reader, { sort: 'articleLikes' })).list[0]).toMatchObject({ _id, articleLikes: 2 });
		const lines = (await notified(writer)).filter(({ notificationRefId }: any) => notificationRefId === _id);
		expect(lines).toEqual([expect.objectContaining({ notificationType: 'LIKE' })]);
	});

	it('keeps the number of comments right', async () => {
		const { _id } = (await create(writer)).value;
		const first = (await comment(reader, _id)).value;
		const second = (await comment(writer, _id, 'Thank you')).value;
		expect((await comments(_id)).value.list.map((item: any) => item._id)).toEqual([first._id, second._id]);
		expect((await get(_id)).value.articleComments).toBe(2);

		expect((await removeComment(first._id, writer)).error).toBe(Message.NO_DATA_FOUND);
		await Promise.all([removeComment(first._id, reader), removeComment(first._id, reader)]);
		expect((await get(_id)).value.articleComments).toBe(1);
		await removeComment(second._id, admin, 'removeCommentByAdmin');
		expect((await get(_id)).value.articleComments).toBe(0);
		const lines = (await notified(writer)).filter(({ notificationRefId }: any) => notificationRefId === _id);
		expect(lines).toEqual([expect.objectContaining({ notificationType: 'COMMENT' })]);
	});

	it('hides an article from everyone but its writer and admins', async () => {
		const { _id } = (await create(writer)).value;
		await hide('HOLD', _id, admin);
		expect((await get(_id)).error).toBe(Message.NO_DATA_FOUND);
		expect((await get(_id, reader)).error).toBe(Message.NO_DATA_FOUND);
		expect((await comments(_id, reader)).error).toBe(Message.NO_DATA_FOUND);
		expect((await comment(reader, _id)).error).toBe(Message.NO_DATA_FOUND);
		expect((await like(_id, reader)).error).toBe(Message.NO_DATA_FOUND);
		expect((await get(_id, writer)).value.articleStatus).toBe('HOLD');
		expect((await update(writer, { _id, articleTitle: 'Changed' })).value.articleStatus).toBe('HOLD');
		await hide('ACTIVE', _id, admin);
		expect((await get(_id)).value.articleTitle).toBe('Changed');
	});

	it('names a specialist only while the profile is verified', async () => {
		const agent = await api.signup('plain_nick', MemberType.AGENT);
		const { _id } = (await create(writer)).value;
		await comment(agent.accessToken, _id);
		const writerOf = async () => (await comments(_id)).value.list[0].writer;
		const profile = (
			await run(
				'mutation ($input: AgentProfileInput!) { createAgentProfile(input: $input) { _id agentVersion } }',
				{ input: AGENT_INPUT },
				agent.accessToken,
			)
		).value;
		expect(await writerOf()).toEqual({ name: 'plain_nick', memberType: 'USER', agentId: null });
		await run(
			'mutation ($input: AgentVerifyInput!) { verifyAgentProfileByAdmin(input: $input) { _id } }',
			{ input: { ...profile, agentStatus: 'VERIFIED' } },
			admin,
		);
		expect(await writerOf()).toEqual({ name: AGENT_INPUT.agentName, memberType: 'AGENT', agentId: agent._id });
	});
});
