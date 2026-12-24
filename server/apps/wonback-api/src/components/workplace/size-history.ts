import { addDays, type DateString } from '@wonback/wage-engine';
import type { WorkplaceSizePeriod } from '../../libs/dto/workplace/workplace.js';
import type { WorkplaceSize } from '../../libs/enums/workplace.enum.js';

interface SizeState {
	startedAt: DateString;
	/** Size from the day after the last period until now. */
	size: WorkplaceSize;
	/** Periods without gaps, oldest first, starting on `startedAt`. */
	history: WorkplaceSizePeriod[];
}

/** `size` applies from `changedAt` on. Days before it keep the size they had. */
export const changeSize = (state: SizeState, size: WorkplaceSize, changedAt: DateString): WorkplaceSizePeriod[] => {
	const lastDay = addDays(changedAt, -1);
	const currentFrom = state.history.length ? addDays(state.history.at(-1)!.to, 1) : state.startedAt;

	const history = [...state.history, { from: currentFrom, to: lastDay, size: state.size }]
		.filter(({ from }) => from < changedAt)
		.map(({ from, to, size: past }) => ({ from, to: to < lastDay ? to : lastDay, size: past }));

	// The same size before and after is one period, not a change.
	while (history.at(-1)?.size === size) history.pop();
	return history;
};

/** Keeps the history in line with a corrected first working day. */
export const moveStart = (history: WorkplaceSizePeriod[], startedAt: DateString): WorkplaceSizePeriod[] =>
	history
		.filter(({ to }) => to >= startedAt)
		.map(({ from, to, size }, index) => ({ from: index === 0 ? startedAt : from, to, size }));
