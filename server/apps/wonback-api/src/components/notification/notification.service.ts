import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { Notification, Notifications } from '../../libs/dto/notification/notification.js';
import { NotificationsInquiry } from '../../libs/dto/notification/notification.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import { NotificationStatus } from '../../libs/enums/notification.enum.js';
import { type NewNotification, notify } from '../../libs/notify.js';

const { WAIT, READ } = NotificationStatus;

@Injectable()
export class NotificationService {
	private readonly logger = new Logger(NotificationService.name);

	constructor(@InjectModel('Notification') private readonly notificationModel: Model<Notification>) {}

	/** The event itself is already saved, so a failed notification must not turn it into an error. */
	public async send(...events: NewNotification[]): Promise<void> {
		try {
			await notify(this.notificationModel, events);
		} catch (err) {
			this.logger.error('Notification was not saved', err);
		}
	}

	public async getNotifications(memberId: Types.ObjectId, input: NotificationsInquiry): Promise<Notifications> {
		const { page, limit, direction = -1, search } = input;
		const match: QueryFilter<Notification> = { recipientId: memberId };
		if (search.notificationStatus) match.notificationStatus = search.notificationStatus;
		const [list, total] = await Promise.all([
			this.notificationModel
				.find(match)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Notification[]>()
				.exec(),
			this.notificationModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	public async getUnreadNotificationCount(memberId: Types.ObjectId): Promise<number> {
		return await this.notificationModel.countDocuments({ recipientId: memberId, notificationStatus: WAIT }).exec();
	}

	public async readNotification(memberId: Types.ObjectId, notificationId: Types.ObjectId): Promise<Notification> {
		const read = await this.notificationModel
			.findOneAndUpdate(
				{ _id: notificationId, recipientId: memberId },
				{ $set: { notificationStatus: READ } },
				{ returnDocument: 'after' },
			)
			.lean<Notification>()
			.exec();
		if (!read) throw new NotFoundException(Message.NO_DATA_FOUND);
		return read;
	}

	public async readAllNotifications(memberId: Types.ObjectId): Promise<number> {
		const { modifiedCount } = await this.notificationModel
			.updateMany({ recipientId: memberId, notificationStatus: WAIT }, { $set: { notificationStatus: READ } })
			.exec();
		return modifiedCount;
	}
}
