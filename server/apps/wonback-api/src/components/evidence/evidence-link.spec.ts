import { createEvidenceLink, isValidEvidenceLink } from './evidence-link.js';

const SECRET = 'a'.repeat(32);
const ID = '1'.repeat(24);
const expiresAt = new Date('2026-03-02T00:05:00Z');
const before = new Date('2026-03-02T00:04:59Z');

const parse = (link: string) => {
	const url = new URL(link, 'http://localhost');
	return {
		evidenceId: url.pathname.split('/')[2],
		expires: url.searchParams.get('expires'),
		signature: url.searchParams.get('signature'),
	};
};

describe('evidence link', () => {
	const link = parse(createEvidenceLink(SECRET, ID, expiresAt));

	it('is valid until it expires', () => {
		expect(isValidEvidenceLink(SECRET, link, before)).toBe(true);
		expect(isValidEvidenceLink(SECRET, link, expiresAt)).toBe(false);
	});

	it.each([
		['another document', { evidenceId: '2'.repeat(24) }],
		['a later time', { expires: String(expiresAt.getTime() + 60_000) }],
		['another signature', { signature: 'f'.repeat(64) }],
		['a short signature', { signature: 'f' }],
		['no signature', { signature: undefined }],
		['a repeated parameter', { signature: [link.signature, link.signature] }],
		['no time', { expires: undefined }],
	])('refuses %s', (_, change) => {
		expect(isValidEvidenceLink(SECRET, { ...link, ...change }, before)).toBe(false);
	});

	it('refuses a link signed with another secret', () => {
		expect(isValidEvidenceLink('b'.repeat(32), link, before)).toBe(false);
	});
});
