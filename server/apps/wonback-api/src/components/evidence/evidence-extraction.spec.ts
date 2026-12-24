import 'reflect-metadata';
import { describe, expect, it } from 'vitest';
import { EvidenceType } from '../../libs/enums/evidence.enum.js';
import { EXTRACTED_FIELDS, schemaFor, toEvidenceData } from './evidence-extraction.js';

const PAYSLIP = EXTRACTED_FIELDS[EvidenceType.PAYSLIP]!;
const CONTRACT = EXTRACTED_FIELDS[EvidenceType.CONTRACT]!;

describe('toEvidenceData', () => {
	it('keeps good values and drops wrong ones one by one', () => {
		const answer = { month: '2026-13', grossAmount: 2_376_000, netAmount: '2,100,000원' };
		expect(toEvidenceData(PAYSLIP, answer)).toEqual({ month: null, grossAmount: 2_376_000, netAmount: null });
	});

	it('takes only the fields of this kind of document', () => {
		const answer = { wageType: 'HOURLY', wageAmount: 11_000, weeklyHours: 52, memberType: 'ADMIN', month: '2026-11' };
		expect(toEvidenceData(CONTRACT, answer)).toEqual({
			wageType: 'HOURLY',
			wageAmount: 11_000,
			weeklyHours: null,
			breakMinutes: null,
			payDay: null,
			startedAt: null,
		});
	});

	it.each([null, 'text', [], 5])('survives an answer that is no object: %j', (answer) => {
		expect(toEvidenceData(PAYSLIP, answer)).toEqual({ month: null, grossAmount: null, netAmount: null });
	});
});

it('lets the AI answer null for every value', () => {
	const { properties, required } = schemaFor(PAYSLIP);
	expect(required).toEqual(['month', 'grossAmount', 'netAmount']);
	for (const { type } of Object.values(properties)) expect(type).toContain('null');
});
