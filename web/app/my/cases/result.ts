import type { WageCalculationFieldsFragment } from '@/gql/graphql';

export type Scenario = WageCalculationFieldsFragment['calcScenarios'][number];
export type WageItem = Scenario['items'][number];
export type Verdict = 'same' | 'more' | 'different' | 'unclear';
export type Reason = 'payment' | 'size' | 'review';

const settlementsOf = ({ months, severance }: Scenario) => [...months, ...(severance ? [severance] : [])];

/**
 * One word for the whole result. It is "different" or "same" only when nothing is left open:
 * everything was compared, and an unknown workplace size does not change the answer.
 */
export const getVerdict = (scenarios: Scenario[]): { verdict: Verdict; reasons: Reason[] } => {
	const settlements = scenarios.flatMap(settlementsOf);
	const reasons: Reason[] = [];
	if (settlements.some(({ difference }) => difference === null || difference === undefined)) reasons.push('payment');
	if (new Set(scenarios.map(({ totals }) => Math.round(totals.difference))).size > 1) reasons.push('size');
	const differs = scenarios.every(({ totals }) => totals.difference > 0);
	// What needs a review can only add to a difference that is already there.
	if (!differs && scenarios.some(({ totals }) => totals.needsReview > 0)) reasons.push('review');

	if (differs) return { verdict: 'different', reasons };
	if (reasons.length) return { verdict: 'unclear', reasons };
	return { verdict: settlements.some(({ difference }) => (difference ?? 0) < 0) ? 'more' : 'same', reasons };
};

export interface ItemGroup {
	type: string;
	amount: number;
	minutes: number;
	needsReview: boolean;
	items: WageItem[];
}

/** The same kind of pay from every month together. What needs a review stays apart, as it is not in the total. */
export const groupItems = (items: WageItem[]): ItemGroup[] => {
	const groups = new Map<string, ItemGroup>();
	for (const item of items) {
		const key = `${item.type}:${item.needsReview}`;
		const group = groups.get(key) ?? {
			type: item.type,
			amount: 0,
			minutes: 0,
			needsReview: item.needsReview,
			items: [],
		};
		group.amount += item.amount;
		group.minutes += item.minutes ?? 0;
		group.items.push(item);
		groups.set(key, group);
	}
	return [...groups.values()];
};
