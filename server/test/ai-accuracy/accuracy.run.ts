import 'reflect-metadata';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import type { ConfigService } from '@nestjs/config';
import { it } from 'vitest';
import { GeminiClient, THINKING_LEVEL } from '../../apps/wonback-api/src/components/ai/gemini.client.js';
import {
	EXTRACTED_FIELDS,
	EXTRACTION_INSTRUCTION,
	schemaFor,
	toEvidenceData,
} from '../../apps/wonback-api/src/components/evidence/evidence-extraction.js';
import type { EvidenceData } from '../../apps/wonback-api/src/libs/dto/evidence/evidence-data.js';
import { EvidenceType } from '../../apps/wonback-api/src/libs/enums/evidence.enum.js';
import { fileOf, type Sample, SAMPLES } from './samples.js';
import { report, score } from './score.js';

/**
 * Sends the made-up documents to the real Gemini, with the same instruction, schema and checks as the service:
 *
 *   npm run ai:accuracy
 *
 * Reads GEMINI_API_KEY from `.env`. Not part of `npm test`: it needs a key and the network.
 * Every answer is saved at once. After a stop or an overload the same command asks only for the missing ones.
 */
const MIME = { pdf: 'application/pdf', png: 'image/png', photo: 'image/jpeg' } as const;
/** From one request to the next: a free key allows only a few in a minute. */
const PAUSE_MS = Number(process.env.AI_PAUSE_MS ?? 5_000);
/** Waits 5, 10 and 20 seconds before the next try, as Google advises for an overload. */
const TRIES = 4;
/** So many documents in a row without an answer: it is better to come back later. */
const GIVE_UP_AFTER = 3;

/** Then it stops and keeps what it has. */
const TIME_LIMIT_MS = 5 * 60_000;

const RESULT = new URL('./RESULT.md', import.meta.url);

const fieldsOf = ({ type }: Sample) => EXTRACTED_FIELDS[EvidenceType[type]]!;

it('measures how well the AI copies values', async () => {
	if (existsSync('.env')) process.loadEnvFile('.env');
	const gemini = new GeminiClient({ get: (key: string) => process.env[key] } as unknown as ConfigService);
	if (!gemini.isReady) throw new Error('GEMINI_API_KEY is empty in server/.env');

	const files = new Map<string, Buffer>();
	for (const sample of SAMPLES) {
		files.set(sample.id, await readFile(new URL(`./files/${fileOf(sample)}`, import.meta.url)));
	}
	const hash = createHash('sha256').update(
		JSON.stringify([gemini.model, THINKING_LEVEL, EXTRACTION_INSTRUCTION, SAMPLES.map(fieldsOf).map(schemaFor)]),
	);
	for (const file of files.values()) hash.update(file);
	// The name changes with everything that has an influence on the answers, so that two setups are never mixed.
	const saved = new URL(`./.answers-${gemini.model}-${hash.digest('hex').slice(0, 8)}.json`, import.meta.url);

	const answers: Record<string, EvidenceData> = existsSync(saved)
		? (JSON.parse(await readFile(saved, 'utf8')) as Record<string, EvidenceData>)
		: {};

	// The client hides the status from its callers. Here it tells a wrong key from an overload.
	let status = 0;
	const realFetch = globalThis.fetch;
	globalThis.fetch = async (...args) => {
		status = 0;
		const response = await realFetch(...args);
		status = response.status;
		return response;
	};
	const isRefused = () => status >= 400 && status < 500 && status !== 408 && status !== 429;

	const read = async (sample: Sample) => {
		const answer = await gemini.generate({
			instruction: EXTRACTION_INSTRUCTION,
			input: [
				{
					type: sample.format === 'pdf' ? 'document' : 'image',
					mime_type: MIME[sample.format],
					data: files.get(sample.id)!.toString('base64'),
				},
			],
			schema: schemaFor(fieldsOf(sample)),
		});
		return toEvidenceData(fieldsOf(sample), answer);
	};
	const stopAt = Date.now() + TIME_LIMIT_MS;
	const readPatiently = async (sample: Sample) => {
		for (let attempt = 1; attempt <= TRIES; attempt++) {
			try {
				return await read(sample);
			} catch {
				// The client has already logged the reason.
				if (isRefused()) {
					throw new Error(
						status === 400 || status === 401
							? `Google refused the request (${status}). API_KEY_INVALID above: copy GEMINI_API_KEY in server/.env again.`
							: `Google refused the request (${status}). 403: open https://aistudio.google.com/projects and check the project.`,
					);
				}
				if (Date.now() > stopAt) break;
				if (attempt < TRIES) await wait(PAUSE_MS * 2 ** (attempt - 1));
			}
		}
		return null;
	};

	let failedInRow = 0;
	for (const [i, sample] of SAMPLES.entries()) {
		const name = `${i + 1}/${SAMPLES.length} ${sample.id}`;
		if (answers[sample.id]) {
			console.log(`${name}: already read`);
			continue;
		}
		const startedAt = Date.now();
		if (startedAt > stopAt) {
			console.log('Gemini is slow now: stopped after 5 minutes.');
			break;
		}
		const answer = await readPatiently(sample);
		if (!answer) {
			console.log(`${name}: no answer`);
			if (++failedInRow === GIVE_UP_AFTER) break;
			continue;
		}
		failedInRow = 0;
		answers[sample.id] = answer;
		await writeFile(saved, JSON.stringify(answers));
		const result = score(sample, answer);
		const right = result.filter(({ verdict }) => verdict === 'right').length;
		console.log(`${name}: ${right}/${result.length} (${Math.round((Date.now() - startedAt) / 1000)} s)`);
		await wait(Math.max(0, PAUSE_MS - (Date.now() - startedAt)));
	}

	const missing = SAMPLES.filter(({ id }) => !answers[id]);
	if (missing.length === SAMPLES.length) {
		throw new Error('No answer from Gemini. The reasons are above. 429 or 503: try again later.');
	}
	const scores = SAMPLES.flatMap((sample) => (answers[sample.id] ? score(sample, answers[sample.id]) : []));
	const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
	const text = report(scores, missing, { model: gemini.model, thinking: THINKING_LEVEL, date });
	await writeFile(RESULT, text);
	console.log(`\n${text}\nSaved: server/test/ai-accuracy/RESULT.md`);
	if (missing.length) {
		console.log(`${missing.length} documents are missing. Run the same command again: it asks only for these.`);
	} else {
		// The next run measures again from the start.
		await rm(saved, { force: true });
	}
});
