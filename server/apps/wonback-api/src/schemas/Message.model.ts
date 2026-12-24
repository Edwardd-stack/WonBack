import { Schema } from 'mongoose';
import type { ConsultationMessage } from '../libs/dto/consultation/message.js';
import { Language } from '../libs/enums/common.enum.js';

const TranslationSchema = new Schema(
	{ language: { type: String, enum: Language, required: true }, text: { type: String, required: true } },
	{ _id: false },
);

const MessageSchema = new Schema<ConsultationMessage>(
	{
		consultationId: { type: Schema.Types.ObjectId, ref: 'Consultation', required: true, immutable: true },
		senderId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		messageContent: { type: String, required: true, immutable: true },
		messageTranslations: { type: [TranslationSchema], default: [] },
		readAt: { type: Date, default: null },
	},
	{ timestamps: { createdAt: true, updatedAt: false }, collection: 'messages' },
);

MessageSchema.index({ consultationId: 1, createdAt: -1 });

export default MessageSchema;
