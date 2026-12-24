import { registerEnumType } from '@nestjs/graphql';

export enum ConsultationStatus {
	REQUESTED = 'REQUESTED',
	ACCEPTED = 'ACCEPTED',
	REJECTED = 'REJECTED',
	CANCELED = 'CANCELED',
	FINISHED = 'FINISHED',
}
registerEnumType(ConsultationStatus, { name: 'ConsultationStatus' });

export enum ConsentScope {
	CASE_DETAIL = 'CASE_DETAIL',
	WORK_LOG = 'WORK_LOG',
	EVIDENCE = 'EVIDENCE',
	PETITION = 'PETITION',
}
registerEnumType(ConsentScope, { name: 'ConsentScope' });
