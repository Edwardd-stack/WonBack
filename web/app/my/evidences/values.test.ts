import { expect, it } from 'vitest';
import { toData, toForm } from './values';

it('keeps unknown values unknown on the way through the form', () => {
	const form = toForm(['month', 'grossAmount', 'netAmount'], { month: '2026-11', grossAmount: 2_376_000 });
	expect(form).toEqual({ month: '2026-11', grossAmount: '2376000', netAmount: '' });
	expect(toData(form)).toMatchObject({ month: '2026-11', grossAmount: 2_376_000, netAmount: null, wageType: null });
});
