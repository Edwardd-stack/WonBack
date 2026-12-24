import { CaseStatus } from '../../libs/enums/case.enum.js';
import { canChangeStatus } from './case-status.js';

const ALLOWED = [
	'DRAFT → SUBMITTED',
	'DRAFT → MATCHED',
	'DRAFT → FILED',
	'DRAFT → DELETE',
	'SUBMITTED → DRAFT',
	'SUBMITTED → MATCHED',
	'SUBMITTED → CLOSED',
	'MATCHED → DRAFT',
	'MATCHED → FILED',
	'MATCHED → CLOSED',
	'FILED → RESOLVED',
	'FILED → CLOSED',
];

it('allows the 12 changes of the design and refuses the other 37', () => {
	const statuses = Object.values(CaseStatus);
	const pairs = statuses.flatMap((from) => statuses.map((to) => ({ from, to })));
	const allowed = pairs.filter(({ from, to }) => canChangeStatus(from, to)).map(({ from, to }) => `${from} → ${to}`);
	expect(pairs).toHaveLength(49);
	expect(allowed.sort()).toEqual([...ALLOWED].sort());
});
