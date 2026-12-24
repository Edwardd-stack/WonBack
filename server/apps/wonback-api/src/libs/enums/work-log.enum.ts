import { registerEnumType } from '@nestjs/graphql';

export enum WorkStatus {
	WORKED = 'WORKED',
	ABSENT = 'ABSENT',
	PAID_LEAVE = 'PAID_LEAVE',
	EMPLOYER_CLOSED = 'EMPLOYER_CLOSED',
}
registerEnumType(WorkStatus, { name: 'WorkStatus' });

export enum WorkDayType {
	WORKDAY = 'WORKDAY',
	OFF_DAY = 'OFF_DAY',
	WEEKLY_HOLIDAY = 'WEEKLY_HOLIDAY',
	PUBLIC_HOLIDAY = 'PUBLIC_HOLIDAY',
}
registerEnumType(WorkDayType, { name: 'WorkDayType' });

export enum WorkSource {
	CLOCK = 'CLOCK',
	MANUAL = 'MANUAL',
}
registerEnumType(WorkSource, { name: 'WorkSource' });
