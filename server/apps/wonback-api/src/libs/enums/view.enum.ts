import { registerEnumType } from '@nestjs/graphql';

export enum ViewGroup {
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
	CASE = 'CASE',
}
registerEnumType(ViewGroup, { name: 'ViewGroup' });
