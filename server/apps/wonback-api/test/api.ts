import { getModelToken } from '@nestjs/mongoose';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import type { Model } from 'mongoose';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { setupApp } from './../src/app.setup.js';
import type { Member } from './../src/libs/dto/member/member.js';
import type { MemberType } from './../src/libs/enums/member.enum.js';

export interface GqlResult {
	data: Record<string, any> | null;
	errors?: { message: string; extensions: { code: string } }[];
}

const SIGNUP = `mutation ($input: MemberInput!) {
	signup(input: $input) { _id memberNick memberType memberPhone memberLanguage memberStatus accessToken }
}`;

/** A made-up workplace: Monday to Friday, 40 hours, one hour break. */
export const WORKPLACE_INPUT = {
	workplaceName: 'Sample Factory',
	workplaceRegion: 'DAEJEON',
	workplaceIndustry: 'MANUFACTURING',
	workplaceSize: 'UNDER_5',
	workplaceExemptType: 'NONE',
	wageType: 'HOURLY',
	wageAmount: 11_000,
	weeklyHours: 40,
	workDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
	payDay: 10,
	breakMinutes: 60,
	hasContract: true,
	startedAt: '2026-01-05',
};

/** A made-up case for the workplace above. */
export const CASE_INPUT = {
	caseTypes: ['OVERTIME', 'WEEKLY_HOLIDAY'],
	caseLanguage: 'UZ',
	casePeriodStart: '2026-03-01',
	casePeriodEnd: '2026-04-30',
	caseReportedAmount: 1_250_000,
};

let phone = 10_000_000;

/** Starts the real app on the temporary database, with short helpers for GraphQL calls. */
export const startApi = async (prepare?: (builder: TestingModuleBuilder) => unknown) => {
	const builder = Test.createTestingModule({ imports: [AppModule] });
	prepare?.(builder);
	const moduleRef = await builder.compile();
	const app = moduleRef.createNestApplication<NestExpressApplication>();
	setupApp(app);
	await app.init();

	const members = app.get<Model<Member>>(getModelToken('Member'));

	const gql = async (query: string, variables: object = {}, token?: string): Promise<GqlResult> => {
		const req = request(app.getHttpServer()).post('/graphql').send({ query, variables });
		if (token) void req.set('Authorization', `Bearer ${token}`);
		return (await req).body as GqlResult;
	};

	/** Sends one file the way a browser form does. The file goes into `variables.file`. */
	const uploadFile = async (query: string, variables: object, content: Buffer, token?: string): Promise<GqlResult> => {
		const req = request(app.getHttpServer())
			.post('/graphql')
			.set('apollo-require-preflight', 'true')
			.field('operations', JSON.stringify({ query, variables: { ...variables, file: null } }))
			.field('map', JSON.stringify({ 0: ['variables.file'] }))
			.attach('0', content, { filename: '../../evil.png', contentType: 'image/png' });
		if (token) void req.set('Authorization', `Bearer ${token}`);
		return (await req).body as GqlResult;
	};

	const memberInput = (memberNick: string, extra: object = {}) => ({
		memberNick,
		memberPassword: 'test-password',
		memberPhone: `010${phone++}`,
		memberLanguage: 'UZ',
		memberAdultConfirmed: true,
		...extra,
	});

	const trySignup = (memberNick: string, extra: object = {}) => gql(SIGNUP, { input: memberInput(memberNick, extra) });

	/** Signs up a member and, when asked, gives a role that signup refuses (ADMIN). */
	const signup = async (memberNick: string, memberType?: MemberType) => {
		const { data, errors } = await trySignup(memberNick);
		if (!data) throw new Error(JSON.stringify(errors));
		if (memberType) await members.updateOne({ memberNick }, { memberType });
		return data.signup as { _id: string; accessToken: string } & Record<string, string>;
	};

	return { app, gql, members, signup, trySignup, uploadFile };
};

/** Holds the first `count` callers until all of them have arrived, so that requests really meet. */
export const meetingPoint = (count: number) => {
	let arrived = 0;
	let open: () => void;
	const opened = new Promise<void>((resolve) => (open = resolve));
	return async (): Promise<void> => {
		if (++arrived >= count) open();
		await opened;
	};
};

export const codeOf = (result: GqlResult) => result.errors?.[0]?.extensions.code;

/** A made-up specialist. */
export const AGENT_INPUT = {
	agentType: 'LABOR_ATTORNEY',
	agentName: 'Sample Specialist',
	agentOrganization: 'Sample Office',
	agentLicenseNo: 'SAMPLE-1',
	agentLanguages: ['KO', 'UZ'],
	agentRegions: ['DAEJEON'],
	agentCaseTypes: ['OVERTIME', 'WEEKLY_HOLIDAY'],
	agentIntro: 'A made-up introduction',
};
