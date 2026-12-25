import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AI_TIMEOUT_MS } from '../../libs/config.js';
import { Message } from '../../libs/enums/common.enum.js';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const API_REVISION = '2026-05-20';
/** Answers within seconds. How well it reads documents: `test/ai-accuracy/RESULT.md`. */
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
/** Copying values and translating need no long reasoning. */
export const THINKING_LEVEL = 'minimal';

export type AiInput =
	{ type: 'text'; text: string } | { type: 'image' | 'document'; mime_type: string; /** base64 */ data: string };

export interface AiRequest {
	instruction: string;
	input: AiInput[];
	/** JSON Schema of the answer. */
	schema: object;
}

interface InteractionAnswer {
	steps?: { content?: { type?: string; text?: string }[] }[];
}

/** The only place that talks to Gemini. The key stays on the server and goes into a header, never into a URL. */
@Injectable()
export class GeminiClient {
	private readonly logger = new Logger(GeminiClient.name);
	private readonly key: string | undefined;
	public readonly model: string;

	constructor(config: ConfigService) {
		this.key = config.get<string>('GEMINI_API_KEY') || undefined;
		this.model = config.get<string>('GEMINI_MODEL') || DEFAULT_MODEL;
	}

	public get isReady(): boolean {
		return this.key !== undefined;
	}

	/** The parsed JSON of the answer. Its shape is not trusted: the caller has to check it. */
	public async generate({ instruction, input, schema }: AiRequest): Promise<unknown> {
		if (!this.key) throw new ServiceUnavailableException(Message.AI_NOT_AVAILABLE);
		try {
			const response = await fetch(ENDPOINT, {
				method: 'POST',
				headers: { 'content-type': 'application/json', 'x-goog-api-key': this.key, 'api-revision': API_REVISION },
				body: JSON.stringify({
					model: this.model,
					system_instruction: instruction,
					input,
					response_format: { type: 'text', mime_type: 'application/json', schema },
					generation_config: { thinking_level: THINKING_LEVEL },
					// Gemini keeps every request for weeks by default.
					store: false,
				}),
				signal: AbortSignal.timeout(AI_TIMEOUT_MS),
			});
			if (!response.ok) {
				// The body of an error can repeat what was sent, so only the status and the code of the reason are logged.
				const reason = /"reason":\s*"([A-Z_]+)"/.exec(await response.text())?.[1] ?? 'no reason given';
				throw new Error(`Gemini answered with ${response.status} (${reason})`);
			}
			const { steps } = (await response.json()) as InteractionAnswer;
			const text = steps
				?.at(-1)
				?.content?.filter(({ type }) => type === 'text')
				.map((part) => part.text ?? '')
				.join('');
			return JSON.parse(text ?? '');
		} catch (err) {
			// A syntax error of JSON.parse quotes the text, which can hold personal data.
			this.logger.error(err instanceof SyntaxError ? 'Gemini did not answer with JSON' : String(err));
			throw new ServiceUnavailableException(Message.AI_FAILED);
		}
	}
}
