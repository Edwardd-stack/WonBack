import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import type { ConfigService } from '@nestjs/config';
import { expect, it } from 'vitest';
import { GeminiClient } from '../../apps/wonback-api/src/components/ai/gemini.client.js';
import {
	EXTRACTED_FIELDS,
	EXTRACTION_INSTRUCTION,
	schemaFor,
	toEvidenceData,
} from '../../apps/wonback-api/src/components/evidence/evidence-extraction.js';
import { EvidenceType } from '../../apps/wonback-api/src/libs/enums/evidence.enum.js';
import { fileOf, type Sample, SAMPLES } from './samples.js';
import { type FieldScore, report, score } from './score.js';

/**
 * Sends the made-up documents to the real Gemini, with the same instruction, schema and checks as the service:
 *
 *   npm run ai:accuracy
 *
 * Reads GEMINI_API_KEY from `.env`. Not part of `npm test`: it needs a key, the network and a few minutes.
 */
const MIME = { pdf: 'application/pdf', png: 'image/png', photo: 'image/jpeg' } as const;
/** A free key allows only a few requests in a minute. */
const PAUSE_MS = Number(process.env.AI_PAUSE_MS ?? 7_000);
const RETRY_MS = PAUSE_MS * 9;
const TRIES = 3;

it('measures how well the AI copies values', async () => {
	if (existsSync('.env')) process.loadEnvFile('.env');
	const gemini = new GeminiClient({ get: (key: string) => process.env[key] } as unknown as ConfigService);
	if (!gemini.isReady) throw new Error('GEMINI_API_KEY is empty in server/.env');

	const read = async (sample: Sample) => {
		const fields = EXTRACTED_FIELDS[EvidenceType[sample.type]]!;
		const file = await readFile(new URL(`./files/${fileOf(sample)}`, import.meta.url));
		const answer = await gemini.generate({
			instruction: EXTRACTION_INSTRUCTION,
			input: [
				{
					type: sample.format === 'pdf' ? 'document' : 'image',
					mime_type: MIME[sample.format],
					data: file.toString('base64'),
				},
			],
			schema: schemaFor(fields),
		});
		return toEvidenceData(fields, answer);
	};

	const scores: FieldScore[] = [];
	const failed: Sample[] = [];
	for (const [i, sample] of SAMPLES.entries()) {
		for (let attempt = 1; ; attempt++) {
			try {
				const result = score(sample, await read(sample));
				scores.push(...result);
				const right = result.filter(({ verdict }) => verdict === 'right').length;
				console.log(`${i + 1}/${SAMPLES.length} ${sample.id}: ${right}/${result.length}`);
				break;
			} catch {
				// The client has already logged the status. Without any answer so far, the key is the likely reason.
				if (attempt === TRIES && !scores.length) {
					throw new Error('No answer from Gemini. Check the key and the status in the log above.');
				}
				if (attempt === TRIES) {
					failed.push(sample);
					break;
				}
				console.log(`${sample.id}: no answer, next try in ${RETRY_MS / 1000} s`);
				await wait(RETRY_MS);
			}
		}
		await wait(PAUSE_MS);
	}

	const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
	const text = report(scores, failed, { model: gemini.model, date });
	await writeFile(new URL('./RESULT.md', import.meta.url), text);
	console.log(`\n${text}\nSaved: server/test/ai-accuracy/RESULT.md`);
	expect(scores.length).toBeGreaterThan(0);
});
