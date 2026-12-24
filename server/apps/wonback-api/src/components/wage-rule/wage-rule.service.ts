import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
	type OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { addDays, type DateRange, type DateString, toKstDate } from '@wonback/wage-engine';
import { Model, type Types } from 'mongoose';
import { WageRule } from '../../libs/dto/wage-rule/wage-rule.js';
import { WageRuleInput, WageRuleUpdate } from '../../libs/dto/wage-rule/wage-rule.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { INITIAL_RULES } from './initial-rules.js';

type SavedRule = Omit<WageRule, 'effectiveTo'>;

@Injectable()
export class WageRuleService implements OnModuleInit {
	constructor(@InjectModel('WageRule') private readonly wageRuleModel: Model<SavedRule>) {}

	public async onModuleInit(): Promise<void> {
		if (await this.wageRuleModel.exists({})) return;
		try {
			await this.wageRuleModel.insertMany(INITIAL_RULES);
		} catch (err) {
			// Another server that started at the same moment has already saved them.
			if (!isDuplicateKeyError(err)) throw err;
		}
	}

	/** Oldest first. */
	public async getWageRules(): Promise<WageRule[]> {
		const rules = await this.wageRuleModel.find().sort({ effectiveFrom: 1 }).lean<SavedRule[]>().exec();
		return rules.map((rule, i) => ({
			...rule,
			effectiveTo: i + 1 < rules.length ? addDays(rules[i + 1].effectiveFrom, -1) : null,
		}));
	}

	/**
	 * The rules that are valid on any day of these ranges. They are locked first and read again after that,
	 * so an admin cannot change a rule while a calculation is using it.
	 */
	public async takeRules(ranges: DateRange[]): Promise<WageRule[]> {
		const needed = (await this.getWageRules()).filter(({ effectiveFrom, effectiveTo }) =>
			ranges.some(({ from, to }) => effectiveFrom <= to && (effectiveTo === null || effectiveTo >= from)),
		);
		const ids = needed.map(({ _id }) => _id);
		await this.wageRuleModel
			.updateMany({ _id: { $in: ids }, ruleUsedAt: null }, { $set: { ruleUsedAt: new Date() } })
			.exec();
		return (await this.getWageRules()).filter(({ _id }) => ids.some((id) => id.equals(_id)));
	}

	/** ADMIN **/

	public async createWageRuleByAdmin(memberId: Types.ObjectId, input: WageRuleInput): Promise<WageRule> {
		this.checkDate(input.ruleCheckedAt);
		const { _id } = await this.refuseSameDate(() => this.wageRuleModel.create(Object.assign({}, input, { memberId })));
		return await this.findRule(_id);
	}

	public async updateWageRuleByAdmin(memberId: Types.ObjectId, input: WageRuleUpdate): Promise<WageRule> {
		const { _id, ...fields } = input;
		this.checkDate(input.ruleCheckedAt);
		// One step in the database: a calculation that starts now cannot use the rule in between.
		const updated = await this.refuseSameDate(() =>
			this.wageRuleModel.findOneAndUpdate({ _id, ruleUsedAt: null }, { $set: { ...fields, memberId } }).exec(),
		);
		if (!updated && (await this.wageRuleModel.exists({ _id }))) throw new ConflictException(Message.RULE_IS_USED);
		return await this.findRule(_id);
	}

	private async findRule(id: Types.ObjectId | string): Promise<WageRule> {
		const rule = (await this.getWageRules()).find(({ _id }) => _id.equals(id));
		if (!rule) throw new NotFoundException(Message.NO_DATA_FOUND);
		return rule;
	}

	private async refuseSameDate<T>(write: () => Promise<T>): Promise<T> {
		try {
			return await write();
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.USED_RULE_DATE);
			throw err;
		}
	}

	private checkDate(checkedAt?: DateString): void {
		if (checkedAt && checkedAt > toKstDate(new Date())) throw new BadRequestException(Message.WRONG_CHECK_DATE);
	}
}
