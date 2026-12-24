import { mongo } from 'mongoose';

/** A unique index refused the write. */
export const isDuplicateKeyError = (err: unknown): boolean =>
	err instanceof mongo.MongoServerError && err.code === 11000;
