import { addDays, isWithin } from '@wonback/wage-engine';
import type { WorkplaceSizePeriod } from '../../libs/dto/workplace/workplace.js';
import { WorkplaceSize } from '../../libs/enums/workplace.enum.js';
import { changeSize, moveStart } from './size-history.js';

const { UNDER_5, FROM_5_TO_29, OVER_30, UNKNOWN } = WorkplaceSize;
const startedAt = '2026-01-01';

describe('changeSize', () => {
	it('keeps the old size for the days before the change', () => {
		expect(changeSize({ startedAt, size: UNDER_5, history: [] }, FROM_5_TO_29, '2026-07-01')).toEqual([
			{ from: '2026-01-01', to: '2026-06-30', size: UNDER_5 },
		]);
	});

	it('is a plain correction when it applies from the first day', () => {
		expect(changeSize({ startedAt, size: UNKNOWN, history: [] }, UNDER_5, startedAt)).toEqual([]);
	});

	it('replaces what was saved after the given day', () => {
		const history = [{ from: startedAt, to: '2026-06-30', size: UNDER_5 }];
		expect(changeSize({ startedAt, size: FROM_5_TO_29, history }, OVER_30, '2026-04-01')).toEqual([
			{ from: startedAt, to: '2026-03-31', size: UNDER_5 },
		]);
	});

	it('does not record a change to the same size', () => {
		expect(changeSize({ startedAt, size: UNDER_5, history: [] }, UNDER_5, '2026-04-01')).toEqual([]);
	});

	it('matches a day-by-day model for many changes in any order', () => {
		const sizes = Object.values(WorkplaceSize);
		const days = Array.from({ length: 40 }, (_, index) => addDays(startedAt, index));
		let seed = 7;
		const random = (max: number) => (seed = (seed * 48271) % 2147483647) % max;

		for (let run = 0; run < 300; run++) {
			let size: WorkplaceSize = sizes[random(4)];
			let history: WorkplaceSizePeriod[] = [];
			const model = days.map(() => size);
			for (let step = 0; step < 6; step++) {
				const from = random(days.length);
				const next = sizes[random(4)];
				history = changeSize({ startedAt, size, history }, next, days[from]);
				size = next;
				model.fill(next, from);
				const actual = days.map((day) => history.find((period) => isWithin(day, period))?.size ?? size);
				expect(actual).toEqual(model);
			}
		}
	});
});

describe('moveStart', () => {
	const history = [
		{ from: startedAt, to: '2026-03-31', size: UNDER_5 },
		{ from: '2026-04-01', to: '2026-06-30', size: OVER_30 },
	];

	it('extends the first period to an earlier first day', () => {
		expect(moveStart(history, '2025-12-01')[0]).toEqual({ from: '2025-12-01', to: '2026-03-31', size: UNDER_5 });
	});

	it('drops and shortens periods for a later first day', () => {
		expect(moveStart(history, '2026-05-01')).toEqual([{ from: '2026-05-01', to: '2026-06-30', size: OVER_30 }]);
		expect(moveStart(history, '2026-08-01')).toEqual([]);
	});
});
