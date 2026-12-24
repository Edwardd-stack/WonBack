import { Schema } from 'mongoose';
import type { Notification } from '../libs/dto/notification/notification.js';
import { NotificationGroup, NotificationStatus, NotificationType } from '../libs/enums/notification.enum.js';

const NotificationSchema = new Schema<Notification>(
	{
		recipientId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		notificationKey: { type: String, required: true, immutable: true },
		notificationType: { type: String, enum: NotificationType, required: true },
		notificationStatus: { type: String, enum: NotificationStatus, default: NotificationStatus.WAIT },
		notificationGroup: { type: String, enum: NotificationGroup, required: true },
		notificationRefId: { type: Schema.Types.ObjectId, required: true },
		notificationDate: { type: String, default: null },
	},
	{ timestamps: true, collection: 'notifications' },
);

NotificationSchema.index({ recipientId: 1, notificationKey: 1 }, { unique: true });
NotificationSchema.index({ recipientId: 1, notificationStatus: 1, createdAt: 1 });

export default NotificationSchema;
