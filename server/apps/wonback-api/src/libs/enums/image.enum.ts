import { registerEnumType } from '@nestjs/graphql';

/** Public images only. The value is the folder name. */
export enum ImageTarget {
	MEMBER = 'member',
	ARTICLE = 'article',
}
registerEnumType(ImageTarget, { name: 'ImageTarget' });
