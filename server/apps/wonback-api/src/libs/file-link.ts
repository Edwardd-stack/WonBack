import { createHmac, timingSafeEqual } from 'node:crypto';

/** Private files that open through a link. The value is the first part of the path. */
export type LinkedFile = 'evidences' | 'petitions';

export interface FileLink {
	id: string;
	expires: unknown;
	signature: unknown;
	/** The specialist it was made for. Their permission is checked again when the link is opened. */
	viewer?: unknown;
}

const sign = (secret: string, file: LinkedFile, id: string, expires: number, viewer = ''): string =>
	createHmac('sha256', secret).update(`file-link:${file}:${id}:${expires}:${viewer}`).digest('hex');

/** A path that opens one file until `expiresAt`. Changing the id or the time breaks the signature. */
export const createFileLink = (secret: string, file: LinkedFile, id: string, expiresAt: Date, viewer = ''): string => {
	const expires = expiresAt.getTime();
	return `${file}/${id}/file?expires=${expires}&signature=${sign(secret, file, id, expires, viewer)}${viewer && `&viewer=${viewer}`}`;
};

export const isValidFileLink = (
	secret: string,
	file: LinkedFile,
	{ id, expires, signature, viewer = '' }: FileLink,
	now: Date,
): boolean => {
	if (typeof expires !== 'string' || typeof signature !== 'string' || !/^\d{1,15}$/.test(expires)) return false;
	if (typeof viewer !== 'string') return false;
	const expected = Buffer.from(sign(secret, file, id, Number(expires), viewer));
	const actual = Buffer.from(signature);
	return actual.length === expected.length && timingSafeEqual(actual, expected) && now.getTime() < Number(expires);
};
