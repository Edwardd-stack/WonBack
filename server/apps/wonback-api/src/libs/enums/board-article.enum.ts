import { registerEnumType } from '@nestjs/graphql';

export enum BoardArticleCategory {
	GUIDE = 'GUIDE',
	NEWS = 'NEWS',
	QUESTION = 'QUESTION',
	FREE = 'FREE',
}
registerEnumType(BoardArticleCategory, { name: 'BoardArticleCategory' });

export enum BoardArticleStatus {
	ACTIVE = 'ACTIVE',
	/** Hidden by an admin. The writer still sees it. */
	HOLD = 'HOLD',
	DELETE = 'DELETE',
}
registerEnumType(BoardArticleStatus, { name: 'BoardArticleStatus' });
