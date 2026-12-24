import { mongo } from 'mongoose';

/** A unique index refused the write. */
export const isDuplicateKeyError = (err: unknown): boolean =>
	err instanceof mongo.MongoServerError && err.code === 11000;

/** Searches for the text itself: `.` or `*` typed by a user has no special meaning. */
export const containsText = (text: string) => ({
	$regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
	$options: 'i',
});
