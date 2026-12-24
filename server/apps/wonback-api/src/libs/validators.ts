import { applyDecorators } from '@nestjs/common';
import { IsISO8601, Matches, ValidateIf } from 'class-validator';

/** The field may be left out, but not sent as null (`IsOptional` would accept null). */
export const IfSent = () => ValidateIf((_, value) => value !== undefined);

/** A real calendar day in Korea, `YYYY-MM-DD`. */
export const IsCalendarDate = () =>
	applyDecorators(
		Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '$property must be YYYY-MM-DD' }),
		IsISO8601({ strict: true }),
	);
