import { INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import { type Model, Types } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { WonbackBatchModule } from './../src/wonback-batch.module.js';
import { WonbackBatchService } from './../src/wonback-batch.service.js';

/** 09:00 in Korea on the given day. */
const at = (day: string, time = '09:00') => new Date(`${day}T${time}:00+09:00`);

describe('wonback-batch (e2e)', () => {
	let app: INestApplication<App>;
	let service: WonbackBatchService;
	let phone = 20_000_000;

	const modelOf = (name: string) => app.get<Model<any>>(getModelToken(name));
	const newMember = async (memberStatus = 'ACTIVE'): Promise<Types.ObjectId> => {
		const { _id } = await modelOf('Member').create({
			memberNick: `worker${phone}`,
			memberPhone: `010${phone++}`,
			memberPassword: 'x',
			memberLanguage: 'UZ',
			memberStatus,
			memberAdultConfirmedAt: new Date(),
		});
		return _id;
	};
	const notificationsOf = async (recipientId: Types.ObjectId) =>
		await modelOf('Notification')
			.find({ recipientId })
			.sort({ _id: 1 })
			.select('-_id notificationType notificationRefId notificationDate')
			.lean();

	beforeAll(async () => {
		const moduleRef = await Test.createTestingModule({ imports: [WonbackBatchModule] }).compile();
		app = moduleRef.createNestApplication();
		await app.init();
		service = app.get(WonbackBatchService);
	});
	afterAll(() => app.close());

	it('GET /health', () => request(app.getHttpServer()).get('/health').expect(200, { status: 'ok' }));

	it('runs its jobs at Korean times', () => {
		const jobs = app.get(SchedulerRegistry).getCronJobs();
		expect([...jobs.keys()].sort((a, b) => a.localeCompare(b))).toEqual([
			'batchDeadlineReminder',
			'batchExpireConsultations',
			'batchOpenShiftReminder',
			'batchTopAgents',
		]);
		const next = jobs.get('batchDeadlineReminder')!.nextDate();
		expect(next.setZone('Asia/Seoul').toFormat('HH:mm')).toBe('09:00');
	});

	describe('batchDeadlineReminder', () => {
		/** A calculated case with a difference in two months. */
		const newCase = async (memberId: Types.ObjectId, extra: object = {}, dates = ['2029-04-10', '2029-05-10']) => {
			const found = await modelOf('Case').create({
				memberId,
				workplaceId: new Types.ObjectId(),
				caseTypes: ['BASE_WAGE'],
				caseRegion: 'DAEJEON',
				caseIndustry: 'MANUFACTURING',
				caseLanguage: 'UZ',
				casePeriodStart: '2026-03-01',
				casePeriodEnd: '2026-04-30',
				caseReportedAmount: 0,
				caseCalcVersion: 1,
				caseExpireAt: dates[0],
				...extra,
			});
			await modelOf('WageCalculation').create({
				caseId: found._id,
				calcVersion: 1,
				wageRuleIds: [new Types.ObjectId()],
				calcEngineVersion: '1.0.0',
				calcAsOf: '2026-07-20',
				calcContract: {},
				calcPeriod: {},
				calcScenarios: [{ months: dates.map((expireAt) => ({ difference: 1000, expireAt })), severance: null }],
				inputHash: 'x',
			});
			return found._id as Types.ObjectId;
		};

		it('reminds 90, 30 and 7 days before, once each', async () => {
			const memberId = await newMember();
			const caseId = await newCase(memberId, {}, ['2029-04-10']);
			const run = async (day: string) => {
				await service.batchDeadlineReminder(at(day));
				return (await notificationsOf(memberId)).length;
			};
			expect(await run('2029-01-09')).toBe(0); // 91 days left
			expect(await run('2029-01-10')).toBe(1);
			expect(await run('2029-01-10')).toBe(1);
			expect(await run('2029-02-20')).toBe(1);
			expect(await run('2029-03-11')).toBe(2);
			expect(await run('2029-04-03')).toBe(3);
			expect(await run('2029-04-10')).toBe(3);
			expect(await run('2029-04-11')).toBe(3);
			expect((await notificationsOf(memberId))[0]).toEqual({
				notificationType: 'DEADLINE',
				notificationRefId: caseId,
				notificationDate: '2029-04-10',
			});
		});

		it('does not lose a reminder when the server was down on that day', async () => {
			const memberId = await newMember();
			await newCase(memberId);
			await service.batchDeadlineReminder(at('2029-03-20'));
			expect(await notificationsOf(memberId)).toHaveLength(1);
		});

		it('does not send twice when two servers run at the same moment', async () => {
			const memberId = await newMember();
			await newCase(memberId);
			const day = at('2029-03-20');
			await Promise.all([1, 2, 3].map(() => service.batchDeadlineReminder(day)));
			expect(await notificationsOf(memberId)).toHaveLength(1);
		});

		it('goes on with the next month when the first date has passed', async () => {
			const memberId = await newMember();
			await newCase(memberId);
			await service.batchDeadlineReminder(at('2029-04-11'));
			expect(await notificationsOf(memberId)).toMatchObject([{ notificationDate: '2029-05-10' }]);
		});

		it('leaves out finished and removed cases and closed accounts', async () => {
			const memberId = await newMember();
			await newCase(memberId, { caseStatus: 'RESOLVED' });
			await newCase(memberId, { deletedAt: new Date() });
			const blocked = await newMember('BLOCK');
			await newCase(blocked);
			await service.batchDeadlineReminder(at('2029-04-09'));
			expect(await notificationsOf(memberId)).toEqual([]);
			expect(await notificationsOf(blocked)).toEqual([]);
		});
	});

	describe('batchOpenShiftReminder', () => {
		const newShift = async (memberId: Types.ObjectId, workEndAt: Date | null = null) =>
			(
				await modelOf('WorkLog').create({
					memberId,
					workplaceId: new Types.ObjectId(),
					workDate: '2026-07-20',
					workStatus: 'WORKED',
					workStartAt: at('2026-07-20'),
					workEndAt,
					workBreakMinutes: 0,
					workDayType: 'WORKDAY',
					workSource: 'CLOCK',
				})
			)._id as Types.ObjectId;

		it('reminds once about a shift that is open for 12 hours', async () => {
			const memberId = await newMember();
			const shift = await newShift(memberId);
			const finished = await newMember();
			await newShift(finished, at('2026-07-20', '18:00'));

			await service.batchOpenShiftReminder(at('2026-07-20', '20:59'));
			expect(await notificationsOf(memberId)).toEqual([]);
			for (const time of ['21:00', '22:00', '23:00']) await service.batchOpenShiftReminder(at('2026-07-20', time));
			expect(await notificationsOf(memberId)).toEqual([
				{ notificationType: 'OPEN_SHIFT', notificationRefId: shift, notificationDate: '2026-07-20' },
			]);
			expect(await notificationsOf(finished)).toEqual([]);
		});
	});

	describe('consultations', () => {
		const newConsultation = async (createdAt: string, extra: object = {}) => {
			const workerId = await newMember();
			const agentId = new Types.ObjectId();
			const { _id } = await modelOf('Consultation').create({
				caseId: new Types.ObjectId(),
				workerId,
				agentId,
				requestedBy: 'USER',
				consultationMessage: 'x',
				createdAt: at(createdAt),
				...extra,
			});
			return { _id, workerId };
		};
		const statusOf = async (_id: Types.ObjectId) =>
			(await modelOf('Consultation').findById(_id).lean()).consultationStatus as string;

		it('end after 14 days without an answer, and the one who asked is told once', async () => {
			const old = await newConsultation('2029-01-01');
			const fresh = await newConsultation('2029-01-10');
			const accepted = await newConsultation('2029-01-01', { consultationStatus: 'ACCEPTED' });
			expect(await service.batchExpireConsultations(at('2029-01-16'))).toBe(1);
			expect(await service.batchExpireConsultations(at('2029-01-16'))).toBe(0);
			expect(await Promise.all([old, fresh, accepted].map(({ _id }) => statusOf(_id)))).toEqual([
				'CANCELED',
				'REQUESTED',
				'ACCEPTED',
			]);
			expect(await notificationsOf(old.workerId)).toMatchObject([{ notificationType: 'CONSULTATION' }]);
			expect(await notificationsOf(fresh.workerId)).toEqual([]);
		});

		it('set the order of the specialists', async () => {
			const newAgent = async (agentLikes: number) => {
				const memberId = new Types.ObjectId();
				await modelOf('AgentProfile').create({
					memberId,
					agentType: 'LAWYER',
					agentName: 'x',
					agentOrganization: 'x',
					agentLicenseNo: 'x',
					agentLanguages: ['KO'],
					agentRegions: ['SEOUL'],
					agentCaseTypes: ['OVERTIME'],
					agentIntro: 'x',
					agentLikes,
				});
				return memberId;
			};
			const [liked, experienced] = [await newAgent(2), await newAgent(0)];
			await newConsultation('2029-01-01', { agentId: experienced, consultationStatus: 'FINISHED' });
			expect(await service.batchTopAgents()).toBe(2);
			expect(await service.batchTopAgents()).toBe(0);
			const sorted = await modelOf('AgentProfile').find().sort({ agentRank: -1 }).lean();
			expect(sorted.map(({ memberId }) => String(memberId))).toEqual([experienced, liked].map(String));
		});
	});
});
