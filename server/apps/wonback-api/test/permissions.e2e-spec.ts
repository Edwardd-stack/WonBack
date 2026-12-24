import {
	buildClientSchema,
	getIntrospectionQuery,
	type GraphQLField,
	type GraphQLSchema,
	type IntrospectionQuery,
} from 'graphql';
import { Message } from './../src/libs/enums/common.enum.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { startApi, WORKPLACE_INPUT } from './api.js';
import { requestFor, type Samples } from './sample-args.js';

const EVERYONE = `login signup getWageRules getNotices getMember getAgents getAgent
	getBoardArticles getBoardArticle getComments getPublicStats`.split(/\s+/);

const MEMBERS = `agreePrivacyConsent withdrawPrivacyConsent getMyPrivacyConsents checkAuth getMyProfile updateMember
	imageUploader getNotifications getUnreadNotificationCount readNotification readAllNotifications
	createBoardArticle updateBoardArticle removeBoardArticle likeTargetBoardArticle
	createComment updateComment removeComment`.split(/\s+/);

const WORKERS = `createWorkplace updateWorkplace removeWorkplace getMyWorkplaces
	clockIn clockOut undoClockOut createWorkLog updateWorkLog removeWorkLog getWorkLogSummary
	evidenceUploader updateEvidence removeEvidence extractEvidence confirmEvidenceData
	createCase updateCase removeCase closeCase markCaseFiled resolveCase getMyCases getCaseEvents
	calculateWage 	createPetition updatePetition translatePetition confirmPetition 	submitCase withdrawCase likeTargetAgent requestConsultation revokeConsent`.split(
	/\s+/,
);

/** Workers, and specialists for whom every request is checked against the consent of the worker. */
const SHARED = `getCase getWageCalculations getWorkLogs getEvidences getEvidenceUrl getPetitions getPetitionPdf
	acceptConsultation rejectConsultation cancelConsultation finishConsultation getMyConsultations getConsultation
	createMessage getMessages readMessages translateMessage`.split(/\s+/);

const AGENTS = `createAgentProfile updateAgentProfile getMyAgentProfile getOpenCases getOpenCase
	likeTargetCase proposeConsultation reviewPetition`.split(/\s+/);

const ADMINS = `getAllAgentProfilesByAdmin verifyAgentProfileByAdmin closeCaseByAdmin
	getAllBoardArticlesByAdmin updateBoardArticleByAdmin removeCommentByAdmin getDashboardStatsByAdmin
	getAllMembersByAdmin updateMemberByAdmin getAllCasesByAdmin
	createNoticeByAdmin updateNoticeByAdmin removeNoticeByAdmin createWageRuleByAdmin updateWageRuleByAdmin`.split(/\s+/);

const GUEST = 'GUEST';
const ROLES = [GUEST, ...Object.values(MemberType)] as const;
type Role = (typeof ROLES)[number];

const ALLOWED: [readonly string[], readonly Role[]][] = [
	[EVERYONE, ROLES],
	[MEMBERS, Object.values(MemberType)],
	[WORKERS, [MemberType.USER]],
	[SHARED, [MemberType.USER, MemberType.AGENT]],
	[AGENTS, [MemberType.AGENT]],
	[ADMINS, [MemberType.ADMIN]],
];

const rolesFor = (name: string) => ALLOWED.find(([names]) => names.includes(name))?.[1] ?? [];

type Operation = ['query' | 'mutation', GraphQLField<unknown, unknown>];
const operationsOf = (schema: GraphQLSchema): Operation[] => [
	...Object.values(schema.getQueryType()!.getFields()).map((field): Operation => ['query', field]),
	...Object.values(schema.getMutationType()!.getFields()).map((field): Operation => ['mutation', field]),
];

describe('permissions (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let operations: Operation[];
	const tokens = new Map<Role, string>();

	const call = async ([kind, field]: Operation, samples: Samples, token?: string) => {
		const { query, variables, hasFile } = requestFor(kind, field, samples);
		const file = Buffer.from('%PDF-1.7 permission sample');
		const { errors } = await (hasFile
			? api.uploadFile(query, variables, file, token)
			: api.gql(query, variables, token));
		return errors?.[0].message;
	};

	beforeAll(async () => {
		api = await startApi();
		const { data } = await api.gql(getIntrospectionQuery());
		operations = operationsOf(buildClientSchema(data as unknown as IntrospectionQuery));
		for (const type of Object.values(MemberType)) {
			tokens.set(type, (await api.signup(`perm_${type.toLowerCase()}`, type)).accessToken);
		}
	});
	afterAll(() => api.app.close());

	it('knows who may use every operation of the schema', () => {
		const names = operations.map(([, { name }]) => name).toSorted();
		expect(ALLOWED.flatMap(([listed]) => listed).toSorted()).toEqual(names);
	});

	it.each(ROLES)('lets %s use only the allowed operations', async (role) => {
		const refusal = role === GUEST ? Message.NOT_AUTHENTICATED : Message.ONLY_SPECIFIC_ROLES_ALLOWED;
		const wrong: string[] = [];
		for (const operation of operations) {
			const { name } = operation[1];
			const message = await call(operation, {}, tokens.get(role));
			if ((message !== refusal) !== rolesFor(name).includes(role)) wrong.push(`${name}: ${message ?? 'allowed'}`);
		}
		expect(wrong).toEqual([]);
	});

	describe('data of another worker', () => {
		let samples: Samples;
		let ownerToken: string;
		let strangerToken: string;

		beforeAll(async () => {
			ownerToken = (await api.signup('perm_owner')).accessToken;
			strangerToken = (await api.signup('perm_stranger')).accessToken;
			const create = async (name: string, type: string, input: object) => {
				const query = `mutation ($input: ${type}!) { ${name}(input: $input) { _id } }`;
				const { data, errors } = await api.gql(query, { input }, ownerToken);
				if (!data) throw new Error(JSON.stringify(errors));
				return data[name]._id as string;
			};
			const workplaceId = await create('createWorkplace', 'WorkplaceInput', WORKPLACE_INPUT);
			const shift = { workStartAt: '2026-03-02T09:00:00+09:00', workEndAt: '2026-03-02T18:00:00+09:00' };
			const workLogId = await create('createWorkLog', 'WorkLogInput', {
				workplaceId,
				workDate: '2026-03-02',
				workStatus: 'WORKED',
				...shift,
			});
			const period = { casePeriodStart: '2026-03-01', casePeriodEnd: '2026-03-31' };
			const caseId = await create('createCase', 'CaseInput', {
				workplaceId,
				caseTypes: ['OVERTIME'],
				caseLanguage: 'UZ',
				caseReportedAmount: 0,
				...period,
			});
			await api.gql('mutation ($id: String!) { calculateWage(caseId: $id) { _id } }', { id: caseId }, ownerToken);
			const petitionId = await create('createPetition', 'PetitionInput', {
				caseId,
				petitionLanguage: 'UZ',
				petitionStory: 'Namuna matn',
			});
			const { data } = await api.uploadFile(
				'mutation ($file: Upload!, $input: EvidenceInput!) { evidenceUploader(file: $file, input: $input) { _id } }',
				{ input: { workplaceId, evidenceType: 'PAYSLIP', evidenceTitle: 'Sample', evidenceMaskConfirmed: true } },
				Buffer.from('%PDF-1.7 owner sample'),
				ownerToken,
			);
			const evidenceId = data?.evidenceUploader._id as string;
			samples = {
				workplaceId,
				workLogId,
				caseId,
				petitionId,
				evidenceId,
				agentId: caseId,
				'WorkplaceUpdate._id': workplaceId,
				'WorkLogUpdate._id': workLogId,
				'EvidenceUpdate._id': evidenceId,
				'EvidenceDataConfirmInput._id': evidenceId,
				'CaseUpdate._id': caseId,
				'CaseFiledInput._id': caseId,
				'CaseResolveInput._id': caseId,
				'PetitionUpdate._id': petitionId,
				'PetitionConfirmInput._id': petitionId,
				'WorkLogInput.workDate': '2026-03-03',
				workMonth: '2026-03',
				month: '2026-03',
				limit: 10,
				filedAt: '2026-06-01',
				...period,
				...shift,
			};
		});

		/** Operations of a worker that name an existing thing. */
		const withId = () =>
			operations.filter(([kind, field]) => {
				if (![...WORKERS, ...SHARED].includes(field.name)) return false;
				return /"[0-9a-f]{24}"/.test(JSON.stringify(requestFor(kind, field, samples).variables));
			});

		/** Lists that take an id only as a filter: they show nothing instead of refusing. */
		const FILTERED = ['getEvidences', 'getMyCases', 'getMyConsultations'];

		it('answers a stranger as if it did not exist', async () => {
			expect(withId().length).toBeGreaterThan(25);
			const wrong: string[] = [];
			for (const operation of withId().filter(([, { name }]) => !FILTERED.includes(name))) {
				const message = await call(operation, samples, strangerToken);
				if (message !== Message.NO_DATA_FOUND) wrong.push(`${operation[1].name}: ${message ?? 'allowed'}`);
			}
			expect(wrong).toEqual([]);
		});

		it.each(FILTERED.slice(0, 2))('shows a stranger nothing in %s', async (name) => {
			const type = name === 'getEvidences' ? 'EvidencesInquiry' : 'MyCasesInquiry';
			const query = `query ($input: ${type}!) { ${name}(input: $input) { list { _id } } }`;
			const input = { page: 1, limit: 10, search: { workplaceId: samples.workplaceId } };
			expect((await api.gql(query, { input }, strangerToken)).data?.[name].list).toHaveLength(0);
			expect((await api.gql(query, { input }, ownerToken)).data?.[name].list).toHaveLength(1);
		});

		it('is still there for its owner', async () => {
			const wrong: string[] = [];
			for (const operation of withId().filter(([kind]) => kind === 'query')) {
				const message = await call(operation, samples, ownerToken);
				if (message) wrong.push(`${operation[1].name}: ${message}`);
			}
			expect(wrong).toEqual([]);
		});
	});
});
