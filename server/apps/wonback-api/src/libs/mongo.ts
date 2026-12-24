import { mongo, type Schema } from 'mongoose';

/** A unique index refused the write. */
export const isDuplicateKeyError = (err: unknown): boolean =>
	err instanceof mongo.MongoServerError && err.code === 11000;

/** Searches for the text itself: `.` or `*` typed by a user has no special meaning. */
export const containsText = (text: string) => ({
	$regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
	$options: 'i',
});

/** Records can be added and read. Any attempt to change or delete one through Mongoose fails. */
export const makeAppendOnly = <T>(schema: Schema<T>): void => {
	const refuse = () => {
		throw new Error('This collection is append-only');
	};
	schema.pre(
		['updateOne', 'updateMany', 'replaceOne', 'findOneAndUpdate', 'findOneAndReplace', 'findOneAndDelete'],
		refuse,
	);
	schema.pre(['deleteOne', 'deleteMany'], { document: true, query: true }, refuse);
	schema.pre('bulkWrite', refuse);
	schema.pre('save', function () {
		if (!this.isNew) refuse();
	});
};
