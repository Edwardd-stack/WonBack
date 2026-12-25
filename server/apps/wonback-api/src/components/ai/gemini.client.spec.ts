import type { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Message } from '../../libs/enums/common.enum.js';
import { GeminiClient } from './gemini.client.js';

const clientWith = (env: Record<string, string>) =>
	new GeminiClient({ get: (key: string) => env[key] } as unknown as ConfigService);
const REQUEST = { instruction: 'Copy', input: [{ type: 'text' as const, text: 'private words' }], schema: {} };
const answer = (text: string) =>
	Response.json({
		steps: [{ content: [{ type: 'text', text: 'a thought' }] }, { content: [{ type: 'text', text }] }],
	});

describe('GeminiClient', () => {
	const fetchMock = vi.fn<typeof fetch>();
	const log = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
	beforeEach(() => vi.stubGlobal('fetch', fetchMock));
	afterEach(() => {
		vi.unstubAllGlobals();
		fetchMock.mockReset();
		log.mockClear();
	});

	it('sends nothing without a key', async () => {
		const client = clientWith({});
		expect(client.isReady).toBe(false);
		await expect(client.generate(REQUEST)).rejects.toThrow(Message.AI_NOT_AVAILABLE);
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('keeps the key out of the URL, asks not to store the request and reads the last step', async () => {
		fetchMock.mockResolvedValue(answer('{"month":"2026-11"}'));
		expect(await clientWith({ GEMINI_API_KEY: 'test-key' }).generate(REQUEST)).toEqual({ month: '2026-11' });
		const [url, init] = fetchMock.mock.calls[0];
		expect(url).not.toContain('test-key');
		expect(new Headers(init?.headers).get('x-goog-api-key')).toBe('test-key');
		expect(JSON.parse(init?.body as string)).toMatchObject({
			store: false,
			model: 'gemini-3.5-flash-lite',
			generation_config: { thinking_level: 'minimal' },
		});
	});

	it.each([
		['an error', () => new Response('private words', { status: 500 })],
		['no JSON', () => answer('private words')],
		['no steps', () => Response.json({})],
	])('fails on %s without logging what was sent', async (_, respond) => {
		fetchMock.mockResolvedValue(respond());
		await expect(clientWith({ GEMINI_API_KEY: 'test-key' }).generate(REQUEST)).rejects.toThrow(Message.AI_FAILED);
		expect(log).toHaveBeenCalledOnce();
		expect(JSON.stringify(log.mock.calls)).not.toMatch(/private|test-key/);
	});

	it('logs why Google refused a request, but not the message', async () => {
		const error = { message: 'private words', details: [{ reason: 'API_KEY_INVALID' }] };
		fetchMock.mockResolvedValue(Response.json([{ error }], { status: 400 }));
		await expect(clientWith({ GEMINI_API_KEY: 'test-key' }).generate(REQUEST)).rejects.toThrow(Message.AI_FAILED);
		expect(log).toHaveBeenCalledExactlyOnceWith('Error: Gemini answered with 400 (API_KEY_INVALID)');
	});
});
