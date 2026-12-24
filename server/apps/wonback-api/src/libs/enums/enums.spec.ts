import type * as Engine from '@wonback/wage-engine';
import type { WorkDayType, WorkStatus } from './work-log.enum.js';
import type { ExemptType, WageType, Weekday, WorkplaceSize } from './workplace.enum.js';

/** Checked by `npm run typecheck`: values saved by the API must be accepted by the wage engine as they are. */
describe('API enums and wage engine types', () => {
	it('use the same values', () => {
		expectTypeOf<`${WageType}`>().toEqualTypeOf<Engine.WageType>();
		expectTypeOf<`${Weekday}`>().toEqualTypeOf<Engine.Weekday>();
		expectTypeOf<`${WorkplaceSize}`>().toEqualTypeOf<Engine.WorkplaceSize>();
		expectTypeOf<`${ExemptType}`>().toEqualTypeOf<Engine.ExemptType>();
		expectTypeOf<`${WorkStatus}`>().toEqualTypeOf<Engine.WorkStatus>();
		expectTypeOf<`${WorkDayType}`>().toEqualTypeOf<Engine.WorkDayType>();
	});
});
