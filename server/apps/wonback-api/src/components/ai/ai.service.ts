import { ForbiddenException, HttpException, HttpStatus, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types } from 'mongoose';
import { AI_REQUESTS_PER_DAY } from '../../libs/config.js';
import type { AiPurpose, AiUsage } from '../../libs/dto/ai/ai-usage.js';
import { Message } from '../../libs/enums/common.enum.js';
import { PrivacyConsentType } from '../../libs/enums/privacy-consent.enum.js';
import { PrivacyConsentService } from '../privacy-consent/privacy-consent.service.js';
import { type AiRequest, GeminiClient } from './gemini.client.js';

const DAY = 24 * 60 * 60 * 1000;

/** Nothing reaches the AI without the consent of the member, which is checked again for every request. */
@Injectable()
export class AiService {
	constructor(
		@InjectModel('AiUsage') private readonly usageModel: Model<AiUsage>,
		private readonly consentService: PrivacyConsentService,
		private readonly gemini: GeminiClient,
	) {}

	/** `prepare` runs after the checks, so a file is not even read when it may not be sent. */
	public async ask(
		memberId: Types.ObjectId,
		aiPurpose: AiPurpose,
		prepare: () => AiRequest | Promise<AiRequest>,
	): Promise<unknown> {
		if (!(await this.consentService.hasConsent(memberId, PrivacyConsentType.AI_OVERSEAS_TRANSFER))) {
			throw new ForbiddenException(Message.AI_CONSENT_REQUIRED);
		}
		if (!this.gemini.isReady) throw new ServiceUnavailableException(Message.AI_NOT_AVAILABLE);

		const since = new Date(Date.now() - DAY);
		const used = await this.usageModel.countDocuments({ memberId, createdAt: { $gt: since } }).exec();
		if (used >= AI_REQUESTS_PER_DAY) {
			const statusCode = HttpStatus.TOO_MANY_REQUESTS;
			throw new HttpException({ statusCode, message: Message.AI_LIMIT_REACHED }, statusCode);
		}
		const request = await prepare();
		// Written first: a request that failed was sent as well.
		await this.usageModel.create({ memberId, aiPurpose });
		return await this.gemini.generate(request);
	}
}
