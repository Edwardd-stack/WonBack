import { CaseStatus } from '../../libs/enums/case.enum.js';

const { DRAFT, SUBMITTED, MATCHED, FILED, RESOLVED, CLOSED, DELETE } = CaseStatus;

/** Every allowed change of status. Whatever is not here is refused. */
const NEXT: Record<CaseStatus, readonly CaseStatus[]> = {
	[DRAFT]: [SUBMITTED, MATCHED, FILED, DELETE],
	[SUBMITTED]: [DRAFT, MATCHED, CLOSED],
	[MATCHED]: [DRAFT, FILED, CLOSED],
	[FILED]: [RESOLVED, CLOSED],
	[RESOLVED]: [],
	[CLOSED]: [],
	[DELETE]: [],
};

export const canChangeStatus = (from: CaseStatus, to: CaseStatus): boolean => NEXT[from].includes(to);

/** Still in progress. Its workplace and records are needed. */
export const ACTIVE_STATUSES = [DRAFT, SUBMITTED, MATCHED, FILED];
/** After filing, the case shows what was filed and does not change. */
export const EDITABLE_STATUSES = [DRAFT, SUBMITTED, MATCHED];
