import { registerEnumType } from '@nestjs/graphql';

export enum MessageType {
	TEXT = 'TEXT',
	SYSTEM = 'SYSTEM',
}
registerEnumType(MessageType, { name: 'MessageType' });
