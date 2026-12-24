import { registerEnumType } from '@nestjs/graphql';

export enum LikeGroup {
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
	CASE = 'CASE',
}
registerEnumType(LikeGroup, { name: 'LikeGroup' });
