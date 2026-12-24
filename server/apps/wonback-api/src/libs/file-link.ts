import { createHmac, timingSafeEqual } from 'node:crypto';

/** Private files that open through a link. The value is the first part of the path. */
export type LinkedFile = 'evidences' | 'petitions';

export interface FileLink {
	id: string;
	expires: unknown;
	signature: unknown;
}

const sign = (secret: string, file: LinkedFile, id: string, expires: number): string =>
	createHmac('sha256', secret).update(`file-link:${file}:${id}:${expires}`).digest('hex');

/** A path that opens one file until `expiresAt`. Changing the id or the time breaks the signature. */
export const createFileLink = (secret: string, file: LinkedFile, id: string, expiresAt: Date): string => {
	const expires = expiresAt.getTime();
	return `${file}/${id}/file?expires=${expires}&signature=${sign(secret, file, id, expires)}`;
};

export const isValidFileLink = (
	secret: string,
	file: LinkedFile,
	{ id, expires, signature }: FileLink,
	now: Date,
): boolean => {
	if (typeof expires !== 'string' || typeof signature !== 'string' || !/^\d{1,15}$/.test(expires)) return false;
	const expected = Buffer.from(sign(secret, file, id, Number(expires)));
	const actual = Buffer.from(signature);
	return actual.length === expected.length && timingSafeEqual(actual, expected) && now.getTime() < Number(expires);
};
