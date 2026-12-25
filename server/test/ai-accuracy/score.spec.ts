import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	EXTRACTED_FIELDS,
	toEvidenceData,
} from '../../apps/wonback-api/src/components/evidence/evidence-extraction.js';
import { EvidenceType } from '../../apps/wonback-api/src/libs/enums/evidence.enum.js';
import { fileOf, type Sample, SAMPLES } from './samples.js';
import { judge, report, score } from './score.js';

/** The first accepted value of every field. */
const perfect = ({ expected }: Sample) =>
	Object.fromEntries(
		Object.entries(expected).map(([field, value]) => [field, Array.isArray(value) ? value[0] : value]),
	);

describe('judge', () => {
	it.each([
		[10, 10, 'right'],
		[null, null, 'right'],
		[10, null, 'missed'],
		[10, 25, 'wrong'],
		[null, 25, 'invented'],
		[[31, null], null, 'right'],
		[[31, null], 31, 'right'],
		[[31, null], 30, 'wrong'],
	])('expected %j, got %j: %s', (expected, got, verdict) => {
		expect(judge(expected, got)).toBe(verdict);
	});
});

describe.each(SAMPLES.map((sample) => [sample.id, sample] as const))('%s', (_, sample) => {
	it('has its file', () => {
		expect(existsSync(new URL(`./files/${fileOf(sample)}`, import.meta.url))).toBe(true);
	});

	it('expects only values that the service can take over', () => {
		const fields = EXTRACTED_FIELDS[EvidenceType[sample.type]]!;
		expect(Object.keys(sample.expected).sort()).toEqual([...fields].sort());
		expect(score(sample, toEvidenceData(fields, perfect(sample))).map(({ verdict }) => verdict)).toEqual(
			fields.map(() => 'right'),
		);
	});
});

it('lists every mistake and every document without an answer', () => {
	const [first, second] = SAMPLES;
	const text = report(score(first, { ...perfect(first), netAmount: 1 }), [second], {
		model: 'm',
		thinking: 't',
		date: '2026-12-25',
	});
	expect(text).toContain('| **전체** | 3 | 2 | 0 | 1 | 0 |');
	expect(text).toContain(`| ${first.id} | ${first.about} | netAmount | 2169450 | 1 | wrong |`);
	expect(text).toContain(second.id);
});
