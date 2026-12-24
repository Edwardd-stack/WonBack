import { Field, ObjectType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { NotificationGroup, NotificationStatus, NotificationType } from '../../enums/notification.enum.js';
import { TotalCounter } from '../common/pagination.js';

@ObjectType({ description: 'No text here: the client writes it in the language of the reader' })
export class Notification {
	@Field(() => String)
	_id: Types.ObjectId;

	recipientId: Types.ObjectId;

	/** The same event has the same key, so it is announced once even when it is sent twice. */
	notificationKey: string;

	@Field(() => NotificationType)
	notificationType: NotificationType;

	@Field(() => NotificationStatus)
	notificationStatus: NotificationStatus;

	@Field(() => NotificationGroup, { description: 'What notificationRefId points to' })
	notificationGroup: NotificationGroup;

	@Field(() => String)
	notificationRefId: Types.ObjectId;

	@Field(() => String, { nullable: true, description: 'Korean day the notification is about, such as a deadline' })
	notificationDate: DateString | null;

	@Field(() => Date)
	createdAt: Date;
}

@ObjectType()
export class Notifications {
	@Field(() => [Notification])
	list: Notification[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
