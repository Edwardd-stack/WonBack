/**
 * Starts the API on a temporary database with made-up data, to try the service without any setup:
 *
 *   npm run demo            (server)
 *   npm run dev             (web)
 *
 * Accounts: demo_worker, demo_agent and demo_admin, password `wonback-demo`. Everything is gone after Ctrl+C.
 * The data is sent through the public API, so it follows the same rules as the data of a real member.
 */
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

const PORT = process.env.PORT_API ?? '3003';
const API = `http://127.0.0.1:${PORT}`;
const PASSWORD = 'wonback-demo';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('wonback-demo');
const files = await mkdtemp(join(tmpdir(), 'wonback-demo-'));

const api = spawn(process.execPath, ['dist/apps/wonback-api/main.js'], {
	stdio: ['ignore', 'ignore', 'inherit'],
	env: {
		...process.env,
		PORT_API: PORT,
		MONGO_URI: uri,
		SECRET_TOKEN: randomBytes(32).toString('hex'),
		UPLOAD_DIR: join(files, 'uploads'),
		EVIDENCE_DIR: join(files, 'evidences'),
	},
});

const stop = async () => {
	api.kill();
	// Nothing here is kept, so there is no reason to wait until it is written to the disk.
	mongod.instanceInfo?.instance.mongodProcess?.kill('SIGKILL');
	await rm(files, { recursive: true, force: true });
	process.exit(api.exitCode ?? 0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
api.on('exit', stop);

const gql = async (query, variables, token) => {
	const response = await fetch(`${API}/graphql`, {
		method: 'POST',
		headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
		body: JSON.stringify({ query, variables }),
	});
	const { data, errors } = await response.json();
	if (errors) throw new Error(`${errors[0].message} (${query.slice(0, 60)})`);
	return Object.values(data)[0];
};

for (let i = 0; ; i++) {
	try {
		await gql('{ getWageRules { _id } }');
		break;
	} catch (err) {
		if (i > 100) throw err;
		await new Promise((resolve) => setTimeout(resolve, 200));
	}
}

const signup = (memberNick, memberPhone, memberLanguage, memberType = 'USER') =>
	gql('mutation ($input: MemberInput!) { signup(input: $input) { _id accessToken } }', {
		input: {
			memberNick,
			memberPhone,
			memberType,
			memberLanguage,
			memberPassword: PASSWORD,
			memberAdultConfirmed: true,
		},
	});

const worker = await signup('demo_worker', '010-0000-0001', 'KO');
const agent = await signup('demo_agent', '010-0000-0003', 'KO', 'AGENT');
const newAgent = await signup('demo_agent2', '010-0000-0004', 'KO', 'AGENT');
const neighbour = await signup('demo_worker2', '010-0000-0005', 'UZ');
const admin = await signup('demo_admin', '010-0000-0002', 'KO');
// An administrator cannot be made through the API.
const db = await mongoose.createConnection(uri).asPromise();
await db.collection('members').updateOne({ memberNick: 'demo_admin' }, { $set: { memberType: 'ADMIN' } });
await db.close();

const asWorker = (query, variables) => gql(query, variables, worker.accessToken);

await asWorker('mutation ($input: PrivacyConsentInput!) { agreePrivacyConsent(input: $input) { _id } }', {
	input: { consentType: 'SERVICE', consentVersion: '1.0', consentLanguage: 'KO' },
});

// Two finished months and the current one, so that the demo looks the same on any day.
const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
const [year, month] = today.split('-').map(Number);
const day = (monthOffset, date) => new Date(Date.UTC(year, month - 1 + monthOffset, date)).toISOString().slice(0, 10);
const nextDay = (date) => new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10);

const workplace = await asWorker('mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }', {
	input: {
		workplaceName: '샘플 제조업체',
		workplaceRegion: 'GYEONGGI',
		workplaceIndustry: 'MANUFACTURING',
		workplaceSize: 'FROM_5_TO_29',
		workplaceExemptType: 'NONE',
		wageType: 'HOURLY',
		wageAmount: 11_000,
		wageIncludesWeeklyHoliday: false,
		weeklyHours: 40,
		workDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
		weeklyHolidayDay: 'SUN',
		payDay: 10,
		payMonthOffset: 1,
		breakMinutes: 60,
		hasContract: true,
		startedAt: day(-2, 1),
	},
});

for (let date = day(-2, 1), i = 0; date < today; date = nextDay(date)) {
	if ([0, 6].includes(new Date(date).getUTCDay())) continue;
	i++;
	const end = i % 9 === 0 ? '22:30' : i % 4 === 0 ? '20:00' : '18:00';
	await asWorker('mutation ($input: WorkLogInput!) { createWorkLog(input: $input) { _id } }', {
		input: {
			workplaceId: workplace._id,
			workDate: date,
			workStatus: 'WORKED',
			workStartAt: `${date}T09:00:00+09:00`,
			workEndAt: `${date}T${end}:00+09:00`,
		},
	});
}

const checked = await asWorker('mutation ($input: CaseInput!) { createCase(input: $input) { _id } }', {
	input: {
		workplaceId: workplace._id,
		caseTypes: ['OVERTIME', 'NIGHT'],
		caseLanguage: 'KO',
		casePeriodStart: day(-1, 1),
		casePeriodEnd: day(0, 0),
		caseReportedAmount: 0,
		casePayments: [{ month: day(-1, 1).slice(0, 7), amount: 2_376_000 }],
	},
});
await asWorker('mutation ($id: String!) { calculateWage(caseId: $id) { _id } }', { id: checked._id });

// Two specialists: one can be found, the other one waits for the administrator.
const profileOf = async (member, input) =>
	await gql(
		'mutation ($input: AgentProfileInput!) { createAgentProfile(input: $input) { _id agentVersion } }',
		{ input },
		member.accessToken,
	);
const specialist = await profileOf(agent, {
	agentType: 'LABOR_ATTORNEY',
	agentName: '김샘플 노무사',
	agentOrganization: '샘플 노무법인',
	agentLicenseNo: 'SAMPLE-0001',
	agentLanguages: ['KO', 'EN', 'UZ'],
	agentRegions: ['GYEONGGI', 'SEOUL'],
	agentCaseTypes: ['OVERTIME', 'NIGHT', 'WEEKLY_HOLIDAY'],
	agentIntro: '둘러보기용으로 만든 가상의 전문가예요.',
});
await profileOf(newAgent, {
	agentType: 'SUPPORT_CENTER',
	agentName: '샘플 지원센터',
	agentOrganization: '샘플 지원센터',
	agentLicenseNo: 'SAMPLE-0002',
	agentLanguages: ['KO', 'VI'],
	agentRegions: ['DAEJEON'],
	agentCaseTypes: ['BASE_WAGE', 'SEVERANCE'],
	agentIntro: '둘러보기용으로 만든 가상의 기관이에요.',
});
await gql(
	'mutation ($input: AgentVerifyInput!) { verifyAgentProfileByAdmin(input: $input) { _id } }',
	{ input: { ...specialist, agentStatus: 'VERIFIED' } },
	admin.accessToken,
);

/** Another made-up worker with a finished pay check. */
const checkPay = async (member, workplace, caseTypes) => {
	const place = await gql(
		'mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }',
		{
			input: {
				workplaceName: '샘플 물류센터',
				workplaceRegion: 'SEOUL',
				workplaceIndustry: 'LOGISTICS',
				workplaceSize: 'UNDER_5',
				workplaceExemptType: 'NONE',
				wageType: 'HOURLY',
				wageAmount: 11_500,
				weeklyHours: 40,
				workDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
				payDay: 10,
				breakMinutes: 60,
				hasContract: true,
				startedAt: day(-2, 1),
				...workplace,
			},
		},
		member.accessToken,
	);
	const checked = await gql(
		'mutation ($input: CaseInput!) { createCase(input: $input) { _id } }',
		{
			input: {
				workplaceId: place._id,
				caseTypes,
				caseLanguage: 'UZ',
				casePeriodStart: day(-1, 1),
				casePeriodEnd: day(0, 0),
				caseReportedAmount: 0,
			},
		},
		member.accessToken,
	);
	await gql('mutation ($id: String!) { calculateWage(caseId: $id) { _id } }', { id: checked._id }, member.accessToken);
	return checked._id;
};

// An open request of another worker. The specialist sees only the summary.
const openCase = await checkPay(neighbour, {}, ['WEEKLY_HOLIDAY']);
await gql('mutation ($id: String!) { submitCase(caseId: $id) { _id } }', { id: openCase }, neighbour.accessToken);

// Enough workers for the public statistics, which leave out groups under five.
await Promise.all(
	Array.from({ length: 10 }, async (_, i) => {
		const member = await signup(`demo_sample${i + 1}`, `010-0000-${1000 + i}`, 'UZ');
		const workplace = { workplaceRegion: 'GYEONGGI', workplaceIndustry: 'MANUFACTURING', workplaceName: '샘플 공장' };
		await checkPay(member, workplace, i < 5 ? ['OVERTIME', 'NIGHT'] : ['OVERTIME']);
	}),
);

// The guides repeat the rules that the calculation uses.
const ARTICLES = [
	[
		admin,
		'GUIDE',
		'KO',
		'급여명세서에서 먼저 볼 것',
		'1. 근무한 날과 시간이 내 기록과 같은지 확인해요.\n2. 기본급, 연장·야간·휴일수당, 주휴수당이 따로 적혀 있는지 봐요.\n3. 공제 항목과 금액을 확인해요.\n\n다른 점이 있으면 기록과 명세서를 함께 놓고 회사에 물어보세요. 단순한 입력 실수인 경우도 있어요.',
	],
	[
		admin,
		'GUIDE',
		'EN',
		'What to look at first in a payslip',
		'1. Compare the days and hours with your own record.\n2. See whether base pay, overtime, night, holiday and weekly holiday pay are listed separately.\n3. Check the deductions.\n\nIf something differs, ask the company with the record and the payslip side by side. It can be a simple typing mistake.',
	],
	[
		admin,
		'GUIDE',
		'UZ',
		'Oylik varaqasida avval nimaga qarash kerak',
		'1. Ish kunlari va soatlarini oʻz yozuvingiz bilan solishtiring.\n2. Asosiy ish haqi, qoʻshimcha, tungi, dam olish kuni va haftalik dam olish haqi alohida yozilganini koʻring.\n3. Ushlab qolingan summalarni tekshiring.\n\nFarq boʻlsa, yozuv va varaqani yonma-yon qoʻyib kompaniyadan soʻrang. Bu oddiy yozuv xatosi boʻlishi ham mumkin.',
	],
	[
		neighbour,
		'QUESTION',
		'KO',
		'야간근로는 몇 시부터인가요?',
		'저녁 8시부터 새벽 1시까지 일했어요. 야간수당은 몇 시간으로 계산하나요?',
	],
];
for (const [writer, articleCategory, articleLanguage, articleTitle, articleContent] of ARTICLES) {
	const article = await gql(
		'mutation ($input: BoardArticleInput!) { createBoardArticle(input: $input) { _id } }',
		{ input: { articleCategory, articleLanguage, articleTitle, articleContent } },
		writer.accessToken,
	);
	if (articleCategory === 'QUESTION') {
		await gql(
			'mutation ($input: CommentInput!) { createComment(input: $input) { _id } }',
			{
				input: {
					articleId: article._id,
					commentContent:
						'밤 10시부터 다음 날 오전 6시까지가 야간근로예요. 말씀하신 경우에는 10시부터 1시까지 3시간이에요.',
				},
			},
			agent.accessToken,
		);
	}
}

const NOTICES = [
	['NOTICE', 'KO', '샘플 데이터 안내', '이 화면의 사업장, 근무 기록, 금액은 모두 만들어 낸 예시입니다.'],
	[
		'NOTICE',
		'EN',
		'About the sample data',
		'The workplace, the working hours and the amounts shown here are all made up.',
	],
	[
		'NOTICE',
		'UZ',
		'Namuna maʼlumotlar haqida',
		'Bu yerdagi ish joyi, ish vaqtlari va summalar oʻylab topilgan namunadir.',
	],
	[
		'FAQ',
		'KO',
		'계산한 금액과 받은 금액이 다르면 어떻게 하나요?',
		'먼저 빠진 근무 기록이나 지급 항목이 없는지 확인해 주세요. 계산 내역을 회사와 함께 보면서 이야기하면 도움이 돼요.',
	],
	[
		'FAQ',
		'EN',
		'What if the calculated and the paid amounts differ?',
		'First check that no shift or payment is missing. It helps to look at the breakdown together with the company.',
	],
	[
		'FAQ',
		'UZ',
		'Hisoblangan va toʻlangan summa farq qilsa-chi?',
		'Avval biror ish kuni yoki toʻlov kiritilmay qolmaganini tekshiring. Hisob tafsilotini kompaniya bilan birga koʻrib chiqish foydali.',
	],
];
for (const [noticeCategory, noticeLanguage, noticeTitle, noticeContent] of NOTICES) {
	await gql(
		'mutation ($input: NoticeInput!) { createNoticeByAdmin(input: $input) { _id } }',
		{ input: { noticeCategory, noticeStatus: 'ACTIVE', noticeLanguage, noticeTitle, noticeContent } },
		admin.accessToken,
	);
}

console.log(`Demo API: ${API}/graphql\nAccounts: demo_worker, demo_agent, demo_admin (password ${PASSWORD})`);
