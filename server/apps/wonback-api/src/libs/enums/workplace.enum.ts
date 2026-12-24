import { registerEnumType } from '@nestjs/graphql';

export enum Industry {
	MANUFACTURING = 'MANUFACTURING',
	CONSTRUCTION = 'CONSTRUCTION',
	AGRICULTURE = 'AGRICULTURE',
	FISHERY = 'FISHERY',
	RESTAURANT = 'RESTAURANT',
	LOGISTICS = 'LOGISTICS',
	SERVICE = 'SERVICE',
	ETC = 'ETC',
}
registerEnumType(Industry, { name: 'Industry' });

export enum WorkplaceSize {
	UNDER_5 = 'UNDER_5',
	FROM_5_TO_29 = 'FROM_5_TO_29',
	OVER_30 = 'OVER_30',
	UNKNOWN = 'UNKNOWN',
}
registerEnumType(WorkplaceSize, { name: 'WorkplaceSize' });

export enum WageType {
	HOURLY = 'HOURLY',
	DAILY = 'DAILY',
	MONTHLY = 'MONTHLY',
}
registerEnumType(WageType, { name: 'WageType' });

export enum ExemptType {
	NONE = 'NONE',
	AGRI_LIVESTOCK_FISHERY = 'AGRI_LIVESTOCK_FISHERY',
	SURVEILLANCE_APPROVED = 'SURVEILLANCE_APPROVED',
	MANAGER = 'MANAGER',
	UNKNOWN = 'UNKNOWN',
}
registerEnumType(ExemptType, { name: 'ExemptType' });

export enum Weekday {
	MON = 'MON',
	TUE = 'TUE',
	WED = 'WED',
	THU = 'THU',
	FRI = 'FRI',
	SAT = 'SAT',
	SUN = 'SUN',
}
registerEnumType(Weekday, { name: 'Weekday' });
