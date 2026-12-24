import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
	calculateWages,
	toKstDate,
	type WageCalculation as EngineResult,
	type WageCalculationInput,
} from '@wonback/wage-engine';
import { Model, type Types } from 'mongoose';
import { WageCalculation } from '../../libs/dto/wage-calculation/wage-calculation.js';
import type { WorkLog } from '../../libs/dto/work-log/work-log.js';
import { CaseEventType } from '../../libs/enums/case.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { toContract, toEngineLog, toEngineRule } from '../../libs/wage-input.js';
import { CaseAccessService, type Viewer } from '../case/case-access.service.js';
import { ConsentScope } from '../../libs/enums/consultation.enum.js';
import { CaseEventService } from '../case/case-event.service.js';
import { CaseService } from '../case/case.service.js';
import { WageRuleService } from '../wage-rule/wage-rule.service.js';
import { getPaidRanges, hashInput, toCaseResult, withWeekBefore } from './calculation.js';

type NewCalculation = Omit<WageCalculation, '_id' | 'calcVersion' | 'createdAt'>;

@Injectable()
export class WageCalculationService {
	constructor(
		@InjectModel('WageCalculation') private readonly calculationModel: Model<WageCalculation>,
		@InjectModel('WorkLog') private readonly workLogModel: Model<WorkLog>,
		private readonly caseService: CaseService,
		private readonly caseEventService: CaseEventService,
		private readonly caseAccessService: CaseAccessService,
		private readonly wageRuleService: WageRuleService,
	) {}

	/** Saves a new version. When nothing has changed since the last one, that one is returned. */
	public async calculateWage(memberId: Types.ObjectId, caseId: Types.ObjectId): Promise<WageCalculation> {
		const { found, workplace } = await this.caseService.findForCalculation(memberId, caseId);
		const asOf = toKstDate(new Date());
		const period = { from: found.casePeriodStart, to: found.casePeriodEnd };
		const ranges = getPaidRanges(period, workplace.endedAt);

		const workLogs = await this.workLogModel
			.find({
				workplaceId: workplace._id,
				deletedAt: null,
				$or: ranges.map(withWeekBefore).map(({ from, to }) => ({ workDate: { $gte: from, $lte: to } })),
			})
			.select('-workHistory')
			.sort({ workDate: 1, workStartAt: 1, _id: 1 })
			.lean<WorkLog[]>()
			.exec();
		const rules = await this.wageRuleService.takeRules([...ranges, { from: asOf, to: asOf }]);

		const input: WageCalculationInput = {
			contract: toContract(workplace),
			period,
			workLogs: workLogs.map(toEngineLog),
			payments: found.casePayments
				.map(({ month, amount }) => ({ month, amount }))
				.sort((a, b) => a.month.localeCompare(b.month)),
			severancePaid: found.caseSeverancePaid,
			rules: rules.map(toEngineRule),
			asOf,
		};
		const { engineVersion, scenarios } = this.run(input);
		const { calculation, isNew } = await this.saveVersion({
			caseId: found._id,
			wageRuleIds: rules.map(({ _id }) => _id),
			calcEngineVersion: engineVersion,
			calcAsOf: asOf,
			calcContract: input.contract,
			calcPeriod: period,
			calcScenarios: scenarios as WageCalculation['calcScenarios'],
			inputHash: hashInput(input),
		});

		await this.caseService.saveResult(
			found._id,
			calculation.calcVersion,
			toCaseResult(scenarios, calculation.calcAsOf),
		);
		if (isNew) {
			const eventType = CaseEventType.CALCULATED;
			await this.caseEventService.record({ caseId, actorId: memberId, eventType, eventRefId: calculation._id });
		}
		return calculation;
	}

	/** Newest first. */
	public async getWageCalculations(viewer: Viewer, caseId: Types.ObjectId): Promise<WageCalculation[]> {
		await this.caseAccessService.findFor(viewer, caseId, ConsentScope.CASE_DETAIL);
		return await this.calculationModel.find({ caseId }).sort({ calcVersion: -1 }).lean<WageCalculation[]>().exec();
	}

	/** The caller checks first that the member may see this case. */
	public async findLatest(caseId: Types.ObjectId): Promise<WageCalculation | null> {
		return await this.calculationModel.findOne({ caseId }).sort({ calcVersion: -1 }).lean<WageCalculation>().exec();
	}

	public async findVersion(caseId: Types.ObjectId, calcVersion: number): Promise<WageCalculation | null> {
		return await this.calculationModel.findOne({ caseId, calcVersion }).lean<WageCalculation>().exec();
	}

	private run(input: WageCalculationInput): EngineResult {
		try {
			return calculateWages(input);
		} catch (err) {
			// Records that contradict each other, or a day without a rule. The message names the day.
			if (err instanceof RangeError) throw new ConflictException(err.message);
			throw err;
		}
	}

	private async saveVersion(values: NewCalculation): Promise<{ calculation: WageCalculation; isNew: boolean }> {
		const { caseId, inputHash } = values;
		const last = await this.findLatest(caseId);
		if (last?.inputHash === inputHash) return { calculation: last, isNew: false };
		try {
			const created = await this.calculationModel.create({ ...values, calcVersion: (last?.calcVersion ?? 0) + 1 });
			return { calculation: created.toObject(), isNew: true };
		} catch (err) {
			// Another request has just taken this number: look again and take the next one.
			if (isDuplicateKeyError(err)) return await this.saveVersion(values);
			throw err;
		}
	}
}
