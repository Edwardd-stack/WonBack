import { getModelToken } from '@nestjs/mongoose';
import { type Model, Types } from 'mongoose';
import type { Case } from './../src/libs/dto/case/case.js';
import { MemberType } from './../src/libs/enums/member.enum.js';
import { CASE_INPUT, startApi } from './api.js';

describe('statistics (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	let cases: Model<Case>;

	const stats = async () =>
		(
			await api.gql(
				'{ getPublicStats { minimum byCaseType { key workers } byRegion { key workers } byIndustry { key workers } } }',
			)
		).data?.getPublicStats;
	const addCases = (count: number, fields: object, memberId?: Types.ObjectId) =>
		cases.insertMany(
			Array.from({ length: count }, () => ({
				...CASE_INPUT,
				memberId: memberId ?? new Types.ObjectId(),
				workplaceId: new Types.ObjectId(),
				caseTypes: ['OVERTIME'],
				caseRegion: 'SEOUL',
				caseIndustry: 'ETC',
				caseCalcVersion: 1,
				...fields,
			})),
		);

	beforeAll(async () => {
		api = await startApi();
		cases = api.app.get<Model<Case>>(getModelToken('Case'));
	});
	afterAll(() => api.app.close());

	it('shows nothing about a group of four, however many cases they have', async () => {
		await addCases(3, { caseRegion: 'BUSAN' });
		await addCases(10, { caseRegion: 'BUSAN' }, new Types.ObjectId());
		expect(await stats()).toEqual({ minimum: 5, byCaseType: [], byRegion: [], byIndustry: [] });
	});

	it('leaves out removed cases and cases without a calculation', async () => {
		await addCases(5, { deletedAt: new Date() });
		await addCases(5, { caseCalcVersion: 0 });
		expect((await stats()).byRegion).toEqual([]);
	});

	it('rounds down, so that one more person cannot be noticed', async () => {
		await addCases(5, { caseTypes: ['OVERTIME', 'NIGHT'], caseIndustry: 'MANUFACTURING' });
		const before = await stats();
		expect(before.byRegion).toEqual([{ key: 'SEOUL', workers: 5 }]);
		expect(before.byIndustry).toEqual([{ key: 'MANUFACTURING', workers: 5 }]);
		// Nine workers in all: five in Seoul and four in Busan.
		expect(before.byCaseType).toEqual([
			{ key: 'NIGHT', workers: 5 },
			{ key: 'OVERTIME', workers: 5 },
		]);
		await addCases(4, { caseIndustry: 'MANUFACTURING' });
		expect(await stats()).toMatchObject({ byRegion: before.byRegion, byIndustry: before.byIndustry });
		await addCases(1, { caseIndustry: 'MANUFACTURING' });
		expect((await stats()).byRegion).toEqual([{ key: 'SEOUL', workers: 10 }]);
	});

	it('gives admins the exact numbers of the service', async () => {
		const { accessToken } = await api.signup('stats_admin', MemberType.ADMIN);
		await addCases(1, { caseStatus: 'SUBMITTED' });
		const { data } = await api.gql(
			'{ getDashboardStatsByAdmin { members newMembers waitingAgents openCases activeConsultations articles aiRequests } }',
			{},
			accessToken,
		);
		expect(data?.getDashboardStatsByAdmin).toEqual({
			members: 1,
			newMembers: 1,
			waitingAgents: 0,
			openCases: 1,
			activeConsultations: 0,
			articles: 0,
			aiRequests: 0,
		});
	});
});
