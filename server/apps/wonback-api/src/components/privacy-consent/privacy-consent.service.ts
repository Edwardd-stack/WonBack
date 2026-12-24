import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types } from 'mongoose';
import { CONSENT_VERSIONS } from '../../libs/config.js';
import { PrivacyConsent } from '../../libs/dto/privacy-consent/privacy-consent.js';
import { PrivacyConsentInput } from '../../libs/dto/privacy-consent/privacy-consent.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import type { PrivacyConsentType } from '../../libs/enums/privacy-consent.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';

@Injectable()
export class PrivacyConsentService {
	constructor(@InjectModel('PrivacyConsent') private readonly consentModel: Model<PrivacyConsent>) {}

	public async agreePrivacyConsent(memberId: Types.ObjectId, input: PrivacyConsentInput): Promise<PrivacyConsent> {
		const { consentType, consentVersion, consentLanguage } = input;
		if (consentVersion !== CONSENT_VERSIONS[consentType]) {
			throw new BadRequestException(Message.OUTDATED_CONSENT_VERSION);
		}

		try {
			const consent = await this.consentModel.create({
				memberId,
				consentType,
				consentVersion,
				consentLanguage,
				consentAgreedAt: new Date(),
			});
			return consent.toObject();
		} catch (err) {
			if (!isDuplicateKeyError(err)) throw err;
			// Already agreed to this version: the first record stands.
			return await this.findLatest(memberId, consentType);
		}
	}

	/** Ends every valid consent of this type, older versions included. */
	public async withdrawPrivacyConsent(
		memberId: Types.ObjectId,
		consentType: PrivacyConsentType,
	): Promise<PrivacyConsent> {
		const { modifiedCount } = await this.consentModel
			.updateMany({ memberId, consentType, consentWithdrawnAt: null }, { consentWithdrawnAt: new Date() })
			.exec();
		if (!modifiedCount) throw new NotFoundException(Message.NO_DATA_FOUND);
		return await this.findLatest(memberId, consentType);
	}

	/** Only for the current text: a consent to an older one does not count any more. */
	public async hasConsent(memberId: Types.ObjectId, consentType: PrivacyConsentType): Promise<boolean> {
		const consentVersion = CONSENT_VERSIONS[consentType];
		const found = await this.consentModel
			.exists({ memberId, consentType, consentVersion, consentWithdrawnAt: null })
			.exec();
		return found !== null;
	}

	public async getMyPrivacyConsents(memberId: Types.ObjectId): Promise<PrivacyConsent[]> {
		return await this.consentModel
			.find({ memberId })
			.sort({ consentAgreedAt: -1, _id: -1 })
			.lean<PrivacyConsent[]>()
			.exec();
	}

	private async findLatest(memberId: Types.ObjectId, consentType: PrivacyConsentType): Promise<PrivacyConsent> {
		const consent = await this.consentModel
			.findOne({ memberId, consentType })
			.sort({ consentAgreedAt: -1, _id: -1 })
			.lean<PrivacyConsent>()
			.exec();
		if (!consent) throw new NotFoundException(Message.NO_DATA_FOUND);
		return consent;
	}
}
