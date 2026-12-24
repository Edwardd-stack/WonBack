import type { Model } from 'mongoose';
import type { Notification } from './dto/notification/notification.js';

export type NewNotification = Pick<
	Notification,
	'recipientId' | 'notificationType' | 'notificationGroup' | 'notificationRefId'
> & { notificationDate?: string; detail?: string | number };

/** `detail` separates events of the same type about the same thing, such as two messages of one consultation. */
const keyOf = ({ notificationType, notificationRefId, notificationDate, detail }: NewNotification): string =>
	[notificationType, notificationRefId, notificationDate, detail].filter((part) => part !== undefined).join(':');

/**
 * Used by the API and by the batch server. An event that is already announced is left as it is, also when two
 * servers send it at the same moment: the unique index decides. Returns the number of new notifications.
 */
export const notify = async (model: Model<Notification>, events: NewNotification[]): Promise<number> => {
	if (!events.length) return 0;
	const result = await model.bulkWrite(
		events.map((event) => {
			const { recipientId, detail: _, ...fields } = event;
			const filter = { recipientId, notificationKey: keyOf(event) };
			return { updateOne: { filter, update: { $setOnInsert: fields }, upsert: true } };
		}),
		{ ordered: false },
	);
	return result.upsertedCount;
};
