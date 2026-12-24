import { registerEnumType } from '@nestjs/graphql';

export enum NotificationType {
	LIKE = 'LIKE',
	COMMENT = 'COMMENT',
	CONSULTATION = 'CONSULTATION',
	MESSAGE = 'MESSAGE',
	CASE_STATUS = 'CASE_STATUS',
	DEADLINE = 'DEADLINE',
	AGENT_VERIFIED = 'AGENT_VERIFIED',
}
registerEnumType(NotificationType, { name: 'NotificationType' });

export enum NotificationStatus {
	WAIT = 'WAIT',
	READ = 'READ',
}
registerEnumType(NotificationStatus, { name: 'NotificationStatus' });

export enum NotificationGroup {
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
	CASE = 'CASE',
	CONSULTATION = 'CONSULTATION',
}
registerEnumType(NotificationGroup, { name: 'NotificationGroup' });
