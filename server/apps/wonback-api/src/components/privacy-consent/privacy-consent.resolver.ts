import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { PrivacyConsent } from '../../libs/dto/privacy-consent/privacy-consent.js';
import { PrivacyConsentInput } from '../../libs/dto/privacy-consent/privacy-consent.input.js';
import { PrivacyConsentType } from '../../libs/enums/privacy-consent.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { PrivacyConsentService } from './privacy-consent.service.js';

@UseGuards(AuthGuard)
@Resolver()
export class PrivacyConsentResolver {
	constructor(private readonly privacyConsentService: PrivacyConsentService) {}

	@Mutation(() => PrivacyConsent)
	public async agreePrivacyConsent(
		@Args('input') input: PrivacyConsentInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<PrivacyConsent> {
		return await this.privacyConsentService.agreePrivacyConsent(memberId, input);
	}

	@Mutation(() => PrivacyConsent)
	public async withdrawPrivacyConsent(
		@Args('consentType', { type: () => PrivacyConsentType }) consentType: PrivacyConsentType,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<PrivacyConsent> {
		return await this.privacyConsentService.withdrawPrivacyConsent(memberId, consentType);
	}

	@Query(() => [PrivacyConsent])
	public async getMyPrivacyConsents(@AuthMember('_id') memberId: Types.ObjectId): Promise<PrivacyConsent[]> {
		return await this.privacyConsentService.getMyPrivacyConsents(memberId);
	}
}
