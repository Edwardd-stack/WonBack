import { applyDecorators } from '@nestjs/common';
import { IsISO8601, Matches, ValidateIf } from 'class-validator';

/** The field may be left out, but not sent as null (`IsOptional` would accept null). */
export const IfSent = () => ValidateIf((_, value) => value !== undefined);

/** An exact moment. The offset is required, or the server would read the time in its own time zone. */
export const IsInstant = () =>
	applyDecorators(
		Matches(/T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/, {
			message: '$property must be an ISO 8601 time with an offset, like 2026-03-02T09:00:00+09:00',
		}),
		IsISO8601({ strict: true }),
	);

/** A calendar month in Korea, `YYYY-MM`. */
export const IsMonth = () => Matches(/^20\d{2}-(0[1-9]|1[0-2])$/, { message: '$property must be YYYY-MM' });

/** A real calendar day in Korea, `YYYY-MM-DD`. */
export const IsCalendarDate = () =>
	applyDecorators(
		Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '$property must be YYYY-MM-DD' }),
		IsISO8601({ strict: true }),
	);
