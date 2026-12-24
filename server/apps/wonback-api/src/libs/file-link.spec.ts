import { createFileLink, isValidFileLink } from './file-link.js';

const SECRET = 'a'.repeat(32);
const ID = '1'.repeat(24);
const expiresAt = new Date('2026-03-02T00:05:00Z');
const before = new Date('2026-03-02T00:04:59Z');

const parse = (link: string) => {
	const url = new URL(link, 'http://localhost');
	return {
		id: url.pathname.split('/')[2],
		expires: url.searchParams.get('expires'),
		signature: url.searchParams.get('signature'),
	};
};

describe('file link', () => {
	const link = parse(createFileLink(SECRET, 'evidences', ID, expiresAt));

	it('is valid until it expires', () => {
		expect(isValidFileLink(SECRET, 'evidences', link, before)).toBe(true);
		expect(isValidFileLink(SECRET, 'evidences', link, expiresAt)).toBe(false);
	});

	it.each([
		['another document', { id: '2'.repeat(24) }],
		['a later time', { expires: String(expiresAt.getTime() + 60_000) }],
		['another signature', { signature: 'f'.repeat(64) }],
		['a short signature', { signature: 'f' }],
		['no signature', { signature: undefined }],
		['a repeated parameter', { signature: [link.signature, link.signature] }],
		['no time', { expires: undefined }],
	])('refuses %s', (_, change) => {
		expect(isValidFileLink(SECRET, 'evidences', { ...link, ...change }, before)).toBe(false);
	});

	it('belongs to the specialist it was made for', () => {
		const url = new URL(createFileLink(SECRET, 'evidences', ID, expiresAt, 'agent-1'), 'http://localhost');
		const own = { ...link, signature: url.searchParams.get('signature'), viewer: url.searchParams.get('viewer') };
		expect(isValidFileLink(SECRET, 'evidences', own, before)).toBe(true);
		expect(isValidFileLink(SECRET, 'evidences', { ...own, viewer: 'agent-2' }, before)).toBe(false);
		expect(isValidFileLink(SECRET, 'evidences', { ...own, viewer: undefined }, before)).toBe(false);
	});

	it('refuses a link signed with another secret', () => {
		expect(isValidFileLink('b'.repeat(32), 'evidences', link, before)).toBe(false);
	});

	it('does not open a file of another kind with the same id', () => {
		expect(isValidFileLink(SECRET, 'petitions', link, before)).toBe(false);
	});
});
