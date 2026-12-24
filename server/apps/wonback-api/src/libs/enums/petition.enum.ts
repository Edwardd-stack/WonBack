import { registerEnumType } from '@nestjs/graphql';

export enum PetitionStatus {
	DRAFT = 'DRAFT',
	CONFIRMED = 'CONFIRMED',
}
registerEnumType(PetitionStatus, { name: 'PetitionStatus' });
