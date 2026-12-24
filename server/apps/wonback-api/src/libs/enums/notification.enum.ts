import { registerEnumType } from '@nestjs/graphql';

export enum NotificationType {
	LIKE = 'LIKE',
	COMMENT = 'COMMENT',
	CONSULTATION = 'CONSULTATION',
	MESSAGE = 'MESSAGE',
	CASE_STATUS = 'CASE_STATUS',
	DEADLINE = 'DEADLINE',
	OPEN_SHIFT = 'OPEN_SHIFT',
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
	WORK_LOG = 'WORK_LOG',
	CONSULTATION = 'CONSULTATION',
}
registerEnumType(NotificationGroup, { name: 'NotificationGroup' });
