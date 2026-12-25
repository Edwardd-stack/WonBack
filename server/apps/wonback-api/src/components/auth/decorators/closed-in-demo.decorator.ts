import { SetMetadata } from '@nestjs/common';

export const CLOSED_IN_DEMO = 'closedInDemo';

/** Not possible on the public demo, where everybody shares the sample accounts. See `DemoGuard`. */
export const ClosedInDemo = () => SetMetadata(CLOSED_IN_DEMO, true);
