import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type Types } from 'mongoose';
import { ID_NUMBER_PATTERN, MAX_MESSAGE_LENGTH } from '../../libs/config.js';
import type { Consultation } from '../../libs/dto/consultation/consultation.js';
import {
	ConsultationMessage,
	ConsultationMessages,
	MessageInput,
	MessagesInquiry,
	MessageTranslateInput,
} from '../../libs/dto/consultation/message.js';
import { Message } from '../../libs/enums/common.enum.js';
import { ConsultationStatus } from '../../libs/enums/consultation.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { NotificationGroup, NotificationType } from '../../libs/enums/notification.enum.js';
import { PrivacyConsentType } from '../../libs/enums/privacy-consent.enum.js';
import { AgentService } from '../agent/agent.service.js';
import { AiService } from '../ai/ai.service.js';
import { readTranslation, translationOf } from '../ai/translate.js';
import type { Viewer } from '../case/case-access.service.js';
import { NotificationService } from '../notification/notification.service.js';
import { PrivacyConsentService } from '../privacy-consent/privacy-consent.service.js';
import { ConsultationService } from './consultation.service.js';

@Injectable()
export class MessageService {
	constructor(
		@InjectModel('Message') private readonly messageModel: Model<ConsultationMessage>,
		private readonly consultationService: ConsultationService,
		private readonly agentService: AgentService,
		private readonly notificationService: NotificationService,
		private readonly consentService: PrivacyConsentService,
		private readonly aiService: AiService,
	) {}

	public async createMessage(viewer: Viewer, input: MessageInput): Promise<ConsultationMessage> {
		const { messageContent } = input;
		const {
			_id: consultationId,
			workerId,
			agentId,
			consultationStatus,
		} = await this.findOpen(viewer, input.consultationId);
		if (consultationStatus !== ConsultationStatus.ACCEPTED) {
			throw new ConflictException(Message.WRONG_CONSULTATION_STATUS);
		}
		if (ID_NUMBER_PATTERN.test(messageContent)) throw new BadRequestException(Message.HIDE_ID_NUMBER);
		const created = await this.messageModel.create({ consultationId, senderId: viewer._id, messageContent });

		// One notification until the reader has looked, not one for every line.
		const firstUnread = await this.messageModel
			.findOne({ consultationId, senderId: viewer._id, readAt: null })
			.sort({ createdAt: 1, _id: 1 })
			.select('_id')
			.lean<ConsultationMessage>()
			.exec();
		await this.notificationService.send({
			recipientId: viewer.memberType === MemberType.AGENT ? workerId : agentId,
			notificationType: NotificationType.MESSAGE,
			notificationGroup: NotificationGroup.CONSULTATION,
			notificationRefId: consultationId,
			detail: String(firstUnread?._id ?? created._id),
		});
		return created.toObject();
	}

	/** Newest first. */
	public async getMessages(viewer: Viewer, input: MessagesInquiry): Promise<ConsultationMessages> {
		const { page, limit, direction = -1, search } = input;
		const { _id: consultationId } = await this.findOpen(viewer, search.consultationId);
		const [list, total] = await Promise.all([
			this.messageModel
				.find({ consultationId })
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<ConsultationMessage[]>()
				.exec(),
			this.messageModel.countDocuments({ consultationId }).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	/** Returns how many were new. */
	public async readMessages(viewer: Viewer, id: Types.ObjectId): Promise<number> {
		const { _id: consultationId } = await this.findOpen(viewer, id);
		const { modifiedCount } = await this.messageModel
			.updateMany({ consultationId, senderId: { $ne: viewer._id }, readAt: null }, { $set: { readAt: new Date() } })
			.exec();
		return modifiedCount;
	}

	/** Leaves the country, so the reader and the one who wrote it must both have agreed to the AI. */
	public async translateMessage(viewer: Viewer, input: MessageTranslateInput): Promise<ConsultationMessage> {
		const { _id, language } = input;
		const message = await this.findMessage(_id);
		await this.findOpen(viewer, message.consultationId);
		if (message.messageTranslations.some((translation) => translation.language === language)) return message;

		const { AI_OVERSEAS_TRANSFER } = PrivacyConsentType;
		const isOwn = message.senderId.equals(viewer._id);
		if (!isOwn && !(await this.consentService.hasConsent(message.senderId, AI_OVERSEAS_TRANSFER))) {
			throw new ForbiddenException(Message.SENDER_AI_CONSENT_REQUIRED);
		}
		const answer = await this.aiService.ask(viewer._id, 'MESSAGE', () =>
			translationOf(message.messageContent, language),
		);
		// A translation can be longer than the original.
		const text = readTranslation(answer, 3 * MAX_MESSAGE_LENGTH);
		const saved = await this.messageModel
			.findOneAndUpdate(
				{ _id, 'messageTranslations.language': { $ne: language } },
				{ $push: { messageTranslations: { language, text } } },
				{ returnDocument: 'after' },
			)
			.lean<ConsultationMessage>()
			.exec();
		return saved ?? (await this.findMessage(_id));
	}

	private async findMessage(messageId: string): Promise<ConsultationMessage> {
		const message = await this.messageModel.findById(messageId).lean<ConsultationMessage>().exec();
		if (!message) throw new NotFoundException(Message.NO_DATA_FOUND);
		return message;
	}

	/** The worker keeps the conversation. The specialist loses it together with the consent. */
	private async findOpen(viewer: Viewer, consultationId: Types.ObjectId | string): Promise<Consultation> {
		const found = await this.consultationService.findMine(viewer, consultationId);
		if (viewer.memberType === MemberType.AGENT) {
			if (found.consentRevokedAt) throw new NotFoundException(Message.NO_DATA_FOUND);
			await this.agentService.checkVerified(viewer._id);
		}
		return found;
	}
}
