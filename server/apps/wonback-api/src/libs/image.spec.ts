import { getImageExt } from './image.js';

describe('getImageExt', () => {
	it.each([
		['png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]],
		['jpg', [0xff, 0xd8, 0xff, 0xe0]],
		[null, [0x25, 0x50, 0x44, 0x46, 0x2d]], // a PDF is a document, not an image
		[null, [0x89, 0x50]],
		[null, []],
	])('returns %s', (ext, bytes) => {
		expect(getImageExt(Buffer.from(bytes))).toBe(ext);
	});

	it('refuses an HTML or SVG page', () => {
		expect(getImageExt(Buffer.from('<svg onload="alert(1)">'))).toBeNull();
	});
});
