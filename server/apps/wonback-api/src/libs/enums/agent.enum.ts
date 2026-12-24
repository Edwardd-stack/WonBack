import { registerEnumType } from '@nestjs/graphql';

export enum AgentType {
	LABOR_ATTORNEY = 'LABOR_ATTORNEY',
	LAWYER = 'LAWYER',
	SUPPORT_CENTER = 'SUPPORT_CENTER',
}
registerEnumType(AgentType, { name: 'AgentType' });

export enum AgentStatus {
	PENDING = 'PENDING',
	VERIFIED = 'VERIFIED',
	REJECTED = 'REJECTED',
	SUSPENDED = 'SUSPENDED',
}
registerEnumType(AgentStatus, { name: 'AgentStatus' });
