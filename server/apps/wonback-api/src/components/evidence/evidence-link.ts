import { createHmac, timingSafeEqual } from 'node:crypto';

const sign = (secret: string, evidenceId: string, expires: number): string =>
	createHmac('sha256', secret).update(`evidence-link:${evidenceId}:${expires}`).digest('hex');

/** A path that opens one document until `expiresAt`. Changing the id or the time breaks the signature. */
export const createEvidenceLink = (secret: string, evidenceId: string, expiresAt: Date): string => {
	const expires = expiresAt.getTime();
	return `evidences/${evidenceId}/file?expires=${expires}&signature=${sign(secret, evidenceId, expires)}`;
};

export const isValidEvidenceLink = (
	secret: string,
	{ evidenceId, expires, signature }: { evidenceId: string; expires: unknown; signature: unknown },
	now: Date,
): boolean => {
	if (typeof expires !== 'string' || typeof signature !== 'string' || !/^\d{1,15}$/.test(expires)) return false;
	const expected = Buffer.from(sign(secret, evidenceId, Number(expires)));
	const actual = Buffer.from(signature);
	return actual.length === expected.length && timingSafeEqual(actual, expected) && now.getTime() < Number(expires);
};
