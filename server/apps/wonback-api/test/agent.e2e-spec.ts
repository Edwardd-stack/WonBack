import { Message } from './../src/libs/enums/common.enum.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { AGENT_INPUT, CASE_INPUT, startApi, WORKPLACE_INPUT } from './api.js';

const CREATE =
	'mutation ($input: AgentProfileInput!) { createAgentProfile(input: $input) { _id agentStatus agentVersion } }';
const UPDATE =
	'mutation ($input: AgentProfileUpdate!) { updateAgentProfile(input: $input) { agentStatus agentVersion } }';
const VERIFY = 'mutation ($input: AgentVerifyInput!) { verifyAgentProfileByAdmin(input: $input) { agentStatus } }';
const MINE = '{ getMyAgentProfile { _id agentStatus agentStatusReason agentLicenseNo agentVersion } }';
const AGENTS = `query ($input: AgentsInquiry!) { getAgents(input: $input) {
	list { memberId agentName agentLicenseNo agentStatusReason meLiked agentLikes } metaCounter { total }
} }`;
const OPEN = `query ($input: OpenCasesInquiry!) { getOpenCases(input: $input) {
	list { _id caseStatus caseTypes caseRegion caseIndustry caseLanguage caseAmountRange casePeriodMonths meLiked }
} }`;
const page = (search: object = {}) => ({ input: { page: 1, limit: 10, search } });

describe('specialists (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let agent: { _id: string; accessToken: string };
	let worker: { _id: string; accessToken: string };
	let admin: { _id: string; accessToken: string };

	const profile = async () => (await api.gql(MINE, {}, agent.accessToken)).data?.getMyAgentProfile;
	const verify = async (agentStatus: string, extra: object = {}) => {
		const { _id, agentVersion } = await profile();
		return await api.gql(VERIFY, { input: { _id, agentVersion, agentStatus, ...extra } }, admin.accessToken);
	};
	const find = async (search: object = {}, token?: string) =>
		(await api.gql(AGENTS, page(search), token)).data?.getAgents.list as Record<string, unknown>[];

	beforeAll(async () => {
		api = await startApi();
		agent = await api.signup('ag_agent', MemberType.AGENT);
		worker = await api.signup('ag_worker');
		admin = await api.signup('ag_admin', MemberType.ADMIN);
	});
	afterAll(() => api.app.close());

	it('shows a specialist only after an admin has verified the profile', async () => {
		expect(await profile()).toBeNull();
		const created = await api.gql(CREATE, { input: AGENT_INPUT }, agent.accessToken);
		expect(created.data?.createAgentProfile.agentStatus).toBe('PENDING');
		expect((await api.gql(CREATE, { input: AGENT_INPUT }, agent.accessToken)).errors?.[0].message).toBe(
			Message.AGENT_PROFILE_EXISTS,
		);
		expect(await find()).toEqual([]);
		expect((await api.gql(OPEN, page(), agent.accessToken)).errors?.[0].message).toBe(Message.AGENT_NOT_VERIFIED);

		expect((await verify('VERIFIED')).data?.verifyAgentProfileByAdmin.agentStatus).toBe('VERIFIED');
		expect(await find()).toMatchObject([{ memberId: agent._id, agentLicenseNo: null, agentStatusReason: null }]);
	});

	it('finds specialists by what a worker needs', async () => {
		expect(await find({ agentLanguage: 'UZ', agentRegion: 'DAEJEON', agentCaseType: 'OVERTIME' })).toHaveLength(1);
		expect(await find({ agentLanguage: 'VI' })).toHaveLength(0);
		expect(await find({ text: 'sample off' })).toHaveLength(1);
		expect(await find({ text: '.*' })).toHaveLength(0);
	});

	it('saves a specialist for the worker', async () => {
		const LIKE = 'mutation ($id: String!) { likeTargetAgent(agentId: $id) { meLiked agentLikes } }';
		const like = async () => (await api.gql(LIKE, { id: agent._id }, worker.accessToken)).data?.likeTargetAgent;
		expect(await like()).toEqual({ meLiked: true, agentLikes: 1 });
		expect(await find({ isLiked: true }, worker.accessToken)).toHaveLength(1);
		expect(await find({ isLiked: true })).toHaveLength(0);
		expect(await like()).toEqual({ meLiked: false, agentLikes: 0 });
	});

	it('checks a profile again when a verified fact changes', async () => {
		const update = async (input: object) =>
			(await api.gql(UPDATE, { input }, agent.accessToken)).data?.updateAgentProfile.agentStatus;
		expect(await update({ agentIntro: 'Another introduction' })).toBe('VERIFIED');
		expect(await update({ agentLicenseNo: 'SAMPLE-2' })).toBe('PENDING');
		expect(await find()).toEqual([]);
	});

	it('verifies only the version that the admin has seen', async () => {
		const { _id, agentVersion } = await profile();
		await api.gql(UPDATE, { input: { agentName: 'Other Name' } }, agent.accessToken);
		const input = { _id, agentVersion, agentStatus: 'VERIFIED' };
		expect((await api.gql(VERIFY, { input }, admin.accessToken)).errors?.[0].message).toBe(Message.CHANGED_MEANWHILE);
	});

	it('needs a reason to refuse, and a suspended specialist cannot come back alone', async () => {
		expect((await verify('REJECTED')).errors?.[0].message).toBe(Message.REASON_REQUIRED);
		await verify('SUSPENDED', { agentStatusReason: 'Sample reason' });
		expect(await profile()).toMatchObject({ agentStatus: 'SUSPENDED', agentStatusReason: 'Sample reason' });
		await api.gql(UPDATE, { input: { agentName: 'Third Name' } }, agent.accessToken);
		expect((await profile()).agentStatus).toBe('SUSPENDED');
		await verify('VERIFIED');
	});

	it('hides a blocked specialist', async () => {
		await api.members.updateOne({ _id: agent._id }, { memberStatus: 'BLOCK' });
		expect(await find()).toEqual([]);
		await api.members.updateOne({ _id: agent._id }, { memberStatus: 'ACTIVE' });
		expect(await find()).toHaveLength(1);
	});

	describe('open cases', () => {
		let caseId: string;
		const change = async (name: string, token = worker.accessToken) =>
			await api.gql(`mutation ($id: String!) { ${name}(caseId: $id) { _id caseStatus } }`, { id: caseId }, token);
		const open = async (search: object = {}) =>
			(await api.gql(OPEN, page(search), agent.accessToken)).data?.getOpenCases.list as object[];

		beforeAll(async () => {
			const create = async (name: string, type: string, input: object) => {
				const query = `mutation ($input: ${type}!) { ${name}(input: $input) { _id } }`;
				return (await api.gql(query, { input }, worker.accessToken)).data?.[name]._id as string;
			};
			const workplaceId = await create('createWorkplace', 'WorkplaceInput', WORKPLACE_INPUT);
			caseId = await create('createCase', 'CaseInput', { ...CASE_INPUT, workplaceId, caseDesc: 'Private words' });
		});

		it('shows a case only while the worker keeps it open, and without anything personal', async () => {
			expect(await open()).toEqual([]);
			await change('submitCase');
			// The whole answer: a new field has to be added here on purpose.
			expect(await open()).toEqual([
				{
					_id: caseId,
					caseStatus: 'SUBMITTED',
					caseTypes: CASE_INPUT.caseTypes,
					caseRegion: 'DAEJEON',
					caseIndustry: 'MANUFACTURING',
					caseLanguage: 'UZ',
					caseAmountRange: 'FROM_1M_TO_3M',
					casePeriodMonths: 2,
					meLiked: false,
				},
			]);
			expect(await open({ caseType: 'SEVERANCE' })).toEqual([]);
			await change('withdrawCase');
			expect(await open()).toEqual([]);
			expect((await change('withdrawCase')).errors?.[0].message).toBe(Message.WRONG_CASE_STATUS);
		});

		it('is saved by a specialist and closed by an admin', async () => {
			await change('submitCase');
			await change('likeTargetCase', agent.accessToken);
			expect(await open({ isLiked: true })).toMatchObject([{ meLiked: true }]);
			expect((await change('closeCaseByAdmin', admin.accessToken)).data?.closeCaseByAdmin.caseStatus).toBe('CLOSED');
			expect(await open()).toEqual([]);
		});
	});
});
