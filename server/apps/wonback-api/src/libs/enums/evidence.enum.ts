import { registerEnumType } from '@nestjs/graphql';

export enum EvidenceType {
	CONTRACT = 'CONTRACT',
	PAYSLIP = 'PAYSLIP',
	BANK_RECORD = 'BANK_RECORD',
	CHAT = 'CHAT',
	PHOTO = 'PHOTO',
	SCHEDULE = 'SCHEDULE',
	ETC = 'ETC',
}
registerEnumType(EvidenceType, { name: 'EvidenceType' });

export enum AiStatus {
	NONE = 'NONE',
	PROCESSING = 'PROCESSING',
	DONE = 'DONE',
	FAILED = 'FAILED',
}
registerEnumType(AiStatus, { name: 'AiStatus' });
