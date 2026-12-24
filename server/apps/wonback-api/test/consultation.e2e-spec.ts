import type { TestingModuleBuilder } from '@nestjs/testing';
import request from 'supertest';
import { GeminiClient } from './../src/components/ai/gemini.client.js';
import { Message } from './../src/libs/enums/common.enum.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { AGENT_INPUT, CASE_INPUT, startApi, WORKPLACE_INPUT } from './api.js';

type Account = { _id: string; accessToken: string };
const ALL = ['CASE_DETAIL', 'WORK_LOG', 'EVIDENCE', 'PETITION'];
const FIELDS =
	'_id consultationStatus consentScopes consentRevokedAt workerNick agentName unreadMessages caseSummary { _id }';
const page = (search: object = {}) => ({ page: 1, limit: 20, search });

describe('consultations (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let worker: Account;
	let agent: Account;
	let center: Account;
	let stranger: Account;
	let admin: Account;
	let workplaceId: string;
	const gemini = { isReady: true, generate: vi.fn() };

	/** One operation with `input` or an id, answered with the first error or the data. */
	const call = async (as: Account, name: string, args: string, variables: object, fields = `{ ${FIELDS} }`) => {
		const kind = name.startsWith('get') ? 'query' : 'mutation';
		const names = [...args.matchAll(/\$(\w+)/g)].map(([, arg]) => `${arg}: $${arg}`).join(', ');
		const { data, errors } = await api.gql(
			`${kind} (${args}) { ${name}(${names}) ${fields} }`,
			variables,
			as.accessToken,
		);
		return errors ? errors[0].message : data?.[name];
	};
	const send = (as: Account, name: string, type: string, input: object, fields?: string) =>
		call(as, name, `$input: ${type}!`, { input }, fields);
	const act = (as: Account, name: string, consultationId: string, fields?: string) =>
		call(as, name, '$consultationId: String!', { consultationId }, fields);

	const verifiedAgent = async (nick: string, input: object = {}) => {
		const account = await api.signup(nick, MemberType.AGENT);
		const { _id, agentVersion } = await send(
			account,
			'createAgentProfile',
			'AgentProfileInput',
			{ ...AGENT_INPUT, ...input },
			'{ _id agentVersion }',
		);
		const verified = { _id, agentVersion, agentStatus: 'VERIFIED' };
		await send(admin, 'verifyAgentProfileByAdmin', 'AgentVerifyInput', verified, '{ _id }');
		return account;
	};

	/** A case with a shift inside the period, one outside, a document, a calculation and a draft. */
	const newCase = async () => {
		const input = { ...CASE_INPUT, workplaceId, caseDesc: 'Private words' };
		const caseId = (await send(worker, 'createCase', 'CaseInput', input, '{ _id }'))._id as string;
		await call(worker, 'calculateWage', '$caseId: String!', { caseId }, '{ _id }');
		const petition = { caseId, petitionLanguage: 'UZ', petitionStory: 'Namuna', petitionContentKo: '샘플' };
		const petitionId = (await send(worker, 'createPetition', 'PetitionInput', petition, '{ _id }'))._id as string;
		const { data } = await api.uploadFile(
			'mutation ($file: Upload!, $input: EvidenceInput!) { evidenceUploader(file: $file, input: $input) { _id } }',
			{ input: { workplaceId, caseId, evidenceType: 'PAYSLIP', evidenceTitle: 'Doc', evidenceMaskConfirmed: true } },
			Buffer.from(`%PDF-1.7 ${caseId}`),
			worker.accessToken,
		);
		return { caseId, petitionId, evidenceId: data?.evidenceUploader._id as string };
	};
	const ask = async (caseId: string, consentScopes = ALL, to = agent) =>
		await send(worker, 'requestConsultation', 'ConsultationRequestInput', {
			caseId,
			agentId: to._id,
			consentScopes,
			consultationMessage: 'Please help me to check this',
		});
	const accept = (as: Account, _id: string, extra: object = {}) =>
		send(as, 'acceptConsultation', 'ConsultationAcceptInput', { _id, ...extra });

	/** What each scope opens. An answer that is a text is a refusal. */
	const read = {
		CASE_DETAIL: (as: Account, { caseId }: { caseId: string }) =>
			call(as, 'getCase', '$caseId: String!', { caseId }, '{ caseDesc }'),
		WORK_LOG: (as: Account, { caseId }: { caseId: string }) =>
			send(as, 'getWorkLogs', 'WorkLogsInquiry', page({ workplaceId, caseId }), '{ list { workDate } }'),
		EVIDENCE: (as: Account, { evidenceId }: { evidenceId: string }) =>
			call(as, 'getEvidenceUrl', '$evidenceId: String!', { evidenceId }, '{ url }'),
		PETITION: (as: Account, { caseId }: { caseId: string }) =>
			call(as, 'getPetitions', '$caseId: String!', { caseId }, '{ petitionStory }'),
	};
	const openScopes = async (as: Account, sample: { caseId: string; evidenceId: string }) => {
		const answers = await Promise.all(Object.entries(read).map(async ([scope, ask]) => [scope, await ask(as, sample)]));
		return answers.filter(([, answer]) => answer !== Message.NO_DATA_FOUND).map(([scope]) => scope);
	};

	beforeAll(async () => {
		api = await startApi((builder: TestingModuleBuilder) => builder.overrideProvider(GeminiClient).useValue(gemini));
		worker = await api.signup('co_worker');
		stranger = await api.signup('co_stranger');
		admin = await api.signup('co_admin', MemberType.ADMIN);
		agent = await verifiedAgent('co_agent');
		center = await verifiedAgent('co_center', { agentType: 'SUPPORT_CENTER' });
		workplaceId = (await send(worker, 'createWorkplace', 'WorkplaceInput', WORKPLACE_INPUT, '{ _id }'))._id;
		for (const workDate of ['2026-02-02', '2026-03-02']) {
			const shift = { workStartAt: `${workDate}T09:00:00+09:00`, workEndAt: `${workDate}T18:00:00+09:00` };
			const input = { workplaceId, workDate, workStatus: 'WORKED', ...shift };
			await send(worker, 'createWorkLog', 'WorkLogInput', input, '{ _id }');
		}
	});
	afterAll(() => api.app.close());

	it('opens nothing before the specialist has accepted', async () => {
		const sample = await newCase();
		const asked = await ask(sample.caseId);
		expect(asked).toMatchObject({ consultationStatus: 'REQUESTED', agentName: AGENT_INPUT.agentName });
		expect(await openScopes(agent, sample)).toEqual([]);
		expect((await act(agent, 'getConsultation', asked._id)).workerNick).toBeNull();
		expect(await accept(worker, asked._id, { consentScopes: ALL })).toBe(Message.NOT_ALLOWED_REQUEST);

		expect(await accept(agent, asked._id)).toMatchObject({ consultationStatus: 'ACCEPTED', workerNick: 'co_worker' });
		expect(await openScopes(agent, sample)).toEqual(ALL);
		expect(await openScopes(center, sample)).toEqual([]);
	});

	it.each([[['CASE_DETAIL']], [['CASE_DETAIL', 'WORK_LOG']], [['CASE_DETAIL', 'EVIDENCE', 'PETITION']]])(
		'opens only the chosen parts: %s',
		async (scopes) => {
			const sample = await newCase();
			await accept(agent, (await ask(sample.caseId, scopes))._id);
			expect(await openScopes(agent, sample)).toEqual(scopes);
		},
	);

	it('needs CASE_DETAIL among the parts', async () => {
		const { caseId } = await newCase();
		expect(await ask(caseId, ['WORK_LOG'])).toContain('consentScopes');
	});

	it('shows work logs and documents of this case only', async () => {
		const sample = await newCase();
		await accept(agent, (await ask(sample.caseId))._id);
		expect(await read.WORK_LOG(agent, sample)).toEqual({ list: [{ workDate: '2026-03-02' }] });
		const wide = page({ workplaceId, caseId: sample.caseId, from: '2026-01-01', to: '2026-12-31' });
		expect((await send(agent, 'getWorkLogs', 'WorkLogsInquiry', wide, '{ list { workDate } }')).list).toHaveLength(1);
		const all = page({ workplaceId });
		expect(await send(agent, 'getWorkLogs', 'WorkLogsInquiry', all, '{ list { workDate } }')).toBe(
			Message.NO_DATA_FOUND,
		);
		expect(await send(agent, 'getEvidences', 'EvidencesInquiry', page(), '{ list { _id } }')).toBe(
			Message.NO_DATA_FOUND,
		);
		const own = page({ caseId: sample.caseId });
		expect(await send(agent, 'getEvidences', 'EvidencesInquiry', own, '{ list { _id } }')).toEqual({
			list: [{ _id: sample.evidenceId }],
		});
	});

	it('ends every access at the moment the consent is taken back, links included', async () => {
		const sample = await newCase();
		const { _id } = await ask(sample.caseId);
		await accept(agent, _id);
		const { url } = await read.EVIDENCE(agent, sample);
		const pdf = await call(
			agent,
			'getPetitionPdf',
			'$petitionId: String!',
			{ petitionId: sample.petitionId },
			'{ url }',
		);
		const open = (link: string) => request(api.app.getHttpServer()).get(`/${link}`);
		await open(url).expect(200);
		await open(pdf.url).expect(200);

		expect(await act(worker, 'revokeConsent', _id)).toMatchObject({ consultationStatus: 'CANCELED' });
		expect(await openScopes(agent, sample)).toEqual([]);
		await open(url).expect(404);
		await open(pdf.url).expect(404);
		expect((await act(agent, 'getConsultation', _id)).workerNick).toBeNull();
		const messages = page({ consultationId: _id });
		expect(await send(agent, 'getMessages', 'MessagesInquiry', messages, '{ list { _id } }')).toBe(
			Message.NO_DATA_FOUND,
		);
		// The worker goes on alone, and the history shows what happened.
		expect(await call(worker, 'getCase', '$caseId: String!', { caseId: sample.caseId }, '{ caseStatus }')).toEqual({
			caseStatus: 'DRAFT',
		});
		const events = await send(
			worker,
			'getCaseEvents',
			'CaseEventsInquiry',
			page({ caseId: sample.caseId }),
			'{ list { eventType actorId } }',
		);
		const types = events.list.map(({ eventType }: { eventType: string }) => eventType);
		expect(types).toEqual(expect.arrayContaining(['CONSENT_GIVEN', 'CONSENT_REVOKED', 'EVIDENCE_VIEWED']));
		expect(events.list).toContainEqual({ eventType: 'CASE_VIEWED', actorId: agent._id });
	});

	it('ends the access of a suspended specialist', async () => {
		const other = await verifiedAgent('co_suspended');
		const sample = await newCase();
		await accept(other, (await ask(sample.caseId, ALL, other))._id);
		const mine = '{ _id agentVersion }';
		const { data } = await api.gql(`{ getMyAgentProfile ${mine} }`, {}, other.accessToken);
		const input = { ...data?.getMyAgentProfile, agentStatus: 'SUSPENDED', agentStatusReason: 'Sample' };
		expect(await openScopes(other, sample)).toEqual(ALL);
		await send(admin, 'verifyAgentProfileByAdmin', 'AgentVerifyInput', input, '{ _id }');
		expect(await openScopes(other, sample)).toEqual([]);
	});

	it('ends with the consultation and with the case', async () => {
		const first = await newCase();
		const { _id } = await ask(first.caseId);
		await accept(agent, _id);
		await act(agent, 'finishConsultation', _id);
		expect(await openScopes(agent, first)).toEqual([]);

		const second = await newCase();
		const next = (await ask(second.caseId))._id;
		await accept(agent, next);
		await call(worker, 'closeCase', '$caseId: String!', { caseId: second.caseId }, '{ _id }');
		expect(await openScopes(agent, second)).toEqual([]);
		expect((await act(worker, 'getConsultation', next)).consultationStatus).toBe('FINISHED');
	});

	describe('an offer for an open case', () => {
		const offer = (as: Account, caseId: string) =>
			send(as, 'proposeConsultation', 'ConsultationProposalInput', { caseId, consultationMessage: 'I can help' });

		it('is decided by the worker, who chooses the parts', async () => {
			const sample = await newCase();
			expect(await offer(agent, sample.caseId)).toBe(Message.NO_DATA_FOUND);
			await call(worker, 'submitCase', '$caseId: String!', { caseId: sample.caseId }, '{ _id }');
			const { _id } = await offer(agent, sample.caseId);
			const other = await offer(center, sample.caseId);
			expect(await offer(agent, sample.caseId)).toBe(Message.CONSULTATION_EXISTS);
			expect(await accept(agent, _id)).toBe(Message.NOT_ALLOWED_REQUEST);
			expect(await accept(worker, _id)).toBe(Message.CONSENT_SCOPES_REQUIRED);
			await accept(worker, _id, { consentScopes: ['CASE_DETAIL'] });
			expect(await openScopes(agent, sample)).toEqual(['CASE_DETAIL']);
			expect((await act(center, 'getConsultation', other._id)).consultationStatus).toBe('CANCELED');
		});

		it('is not repeated after a refusal and ends when the case is not open any more', async () => {
			const { caseId } = await newCase();
			const open = () => call(worker, 'submitCase', '$caseId: String!', { caseId }, '{ _id }');
			await open();
			await act(worker, 'rejectConsultation', (await offer(agent, caseId))._id);
			expect(await offer(agent, caseId)).toBe(Message.CONSULTATION_REFUSED);
			const { _id } = await offer(center, caseId);
			await call(worker, 'withdrawCase', '$caseId: String!', { caseId }, '{ _id }');
			expect((await act(center, 'getConsultation', _id)).consultationStatus).toBe('CANCELED');
		});
	});

	it('lets only one specialist in when two accept at the same moment', async () => {
		const sample = await newCase();
		const ids = [(await ask(sample.caseId))._id, (await ask(sample.caseId, ALL, center))._id];
		const answers = await Promise.all([accept(agent, ids[0]), accept(center, ids[1])]);
		expect(answers.filter((answer) => typeof answer !== 'string')).toHaveLength(1);
		const opened = await Promise.all([openScopes(agent, sample), openScopes(center, sample)]);
		expect(opened.filter((scopes) => scopes.length)).toEqual([ALL]);
	});

	it('lets an attorney correct the Korean text, and the worker look again before confirming', async () => {
		const sample = await newCase();
		await accept(agent, (await ask(sample.caseId))._id);
		const review = (as: Account) =>
			send(
				as,
				'reviewPetition',
				'PetitionReviewInput',
				{ _id: sample.petitionId, petitionContentKo: '고친 글' },
				'{ petitionStory petitionContentKo petitionVersion }',
			);
		expect(await review(center)).toBe(Message.NOT_ALLOWED_REQUEST);
		const reviewed = await review(agent);
		expect(reviewed).toEqual({ petitionStory: 'Namuna', petitionContentKo: '고친 글', petitionVersion: 1 });
		const confirm = (petitionVersion: number) =>
			send(
				worker,
				'confirmPetition',
				'PetitionConfirmInput',
				{ _id: sample.petitionId, calcVersion: 1, petitionVersion },
				'{ petitionStatus }',
			);
		const stale = { _id: sample.petitionId, petitionContentKo: '샘플', petitionVersion: 0 };
		expect(await send(worker, 'updatePetition', 'PetitionUpdate', stale, '{ _id }')).toBe(Message.CHANGED_MEANWHILE);
		expect(await confirm(0)).toBe(Message.CHANGED_MEANWHILE);
		expect(await confirm(1)).toEqual({ petitionStatus: 'CONFIRMED' });
	});

	describe('messages', () => {
		let consultationId: string;
		const write = (as: Account, messageContent: string) =>
			send(as, 'createMessage', 'MessageInput', { consultationId, messageContent }, '{ _id senderId }');
		const list = (as: Account) =>
			send(as, 'getMessages', 'MessagesInquiry', page({ consultationId }), '{ list { messageContent readAt } }');
		const translate = (as: Account, _id: string, language: string) =>
			send(
				as,
				'translateMessage',
				'MessageTranslateInput',
				{ _id, language },
				'{ messageContent messageTranslations { language text } }',
			);
		const agree = (as: Account) =>
			send(
				as,
				'agreePrivacyConsent',
				'PrivacyConsentInput',
				{ consentType: 'AI_OVERSEAS_TRANSFER', consentVersion: '1.0', consentLanguage: 'KO' },
				'{ _id }',
			);

		beforeAll(async () => {
			consultationId = (await ask((await newCase()).caseId))._id;
		});

		it('begin after the consultation was accepted', async () => {
			expect(await write(worker, 'Salom')).toBe(Message.WRONG_CONSULTATION_STATUS);
			await accept(agent, consultationId);
			expect(await write(worker, 'Salom')).toMatchObject({ senderId: worker._id });
		});

		it('are seen by the two members only', async () => {
			expect((await list(agent)).list).toEqual([{ messageContent: 'Salom', readAt: null }]);
			for (const other of [center, stranger]) {
				expect(await list(other)).toBe(Message.NO_DATA_FOUND);
				expect(await write(other, 'Hi')).toBe(Message.NO_DATA_FOUND);
				expect(await act(other, 'readMessages', consultationId, '')).toBe(Message.NO_DATA_FOUND);
			}
			expect(await list(admin)).toBe(Message.ONLY_SPECIFIC_ROLES_ALLOWED);
		});

		it('announce several lines once and count what is unread', async () => {
			await write(worker, 'Second line');
			const inbox = async () => {
				const input = page({ notificationStatus: 'WAIT' });
				const found = await send(
					agent,
					'getNotifications',
					'NotificationsInquiry',
					input,
					'{ list { notificationType notificationRefId } }',
				);
				return found.list.filter(
					(item: Record<string, string>) =>
						item.notificationType === 'MESSAGE' && item.notificationRefId === consultationId,
				);
			};
			expect(await inbox()).toHaveLength(1);
			expect((await act(agent, 'getConsultation', consultationId)).unreadMessages).toBe(2);
			expect(await act(agent, 'readMessages', consultationId, '')).toBe(2);
			expect(await act(agent, 'readMessages', consultationId, '')).toBe(0);
			await write(worker, 'Third line');
			expect(await inbox()).toHaveLength(2);
		});

		it('refuse ID numbers', async () => {
			expect(await write(worker, 'My number is 900101-5123456')).toBe(Message.HIDE_ID_NUMBER);
		});

		it('are translated only when both have agreed, and only once per language', async () => {
			const { _id } = await write(worker, 'Rahmat');
			gemini.generate.mockResolvedValue({ translation: '감사합니다' });
			await agree(agent);
			expect(await translate(agent, _id, 'KO')).toBe(Message.SENDER_AI_CONSENT_REQUIRED);
			await agree(worker);
			const translated = { messageContent: 'Rahmat', messageTranslations: [{ language: 'KO', text: '감사합니다' }] };
			expect(await translate(agent, _id, 'KO')).toEqual(translated);
			expect(await translate(worker, _id, 'KO')).toEqual(translated);
			expect(gemini.generate).toHaveBeenCalledTimes(1);
			expect(await translate(stranger, _id, 'KO')).toBe(Message.NO_DATA_FOUND);
		});

		it('stay readable for both after the end, but nobody can add one', async () => {
			await act(worker, 'finishConsultation', consultationId);
			expect((await list(agent)).list).toHaveLength(4);
			expect(await write(agent, 'Late')).toBe(Message.WRONG_CONSULTATION_STATUS);
		});
	});
});
