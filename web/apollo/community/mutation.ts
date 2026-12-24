import { graphql } from '@/gql';

export const CREATE_BOARD_ARTICLE = graphql(`
	mutation CreateBoardArticle($input: BoardArticleInput!) {
		createBoardArticle(input: $input) {
			_id
		}
	}
`);

export const UPDATE_BOARD_ARTICLE = graphql(`
	mutation UpdateBoardArticle($input: BoardArticleUpdate!) {
		updateBoardArticle(input: $input) {
			...ArticleFields
			articleContent
		}
	}
`);

export const REMOVE_BOARD_ARTICLE = graphql(`
	mutation RemoveBoardArticle($articleId: String!) {
		removeBoardArticle(articleId: $articleId) {
			_id
		}
	}
`);

export const LIKE_BOARD_ARTICLE = graphql(`
	mutation LikeTargetBoardArticle($articleId: String!) {
		likeTargetBoardArticle(articleId: $articleId) {
			...ArticleFields
		}
	}
`);

export const CREATE_COMMENT = graphql(`
	mutation CreateComment($input: CommentInput!) {
		createComment(input: $input) {
			_id
		}
	}
`);

export const UPDATE_COMMENT = graphql(`
	mutation UpdateComment($input: CommentUpdate!) {
		updateComment(input: $input) {
			...CommentFields
		}
	}
`);

export const REMOVE_COMMENT = graphql(`
	mutation RemoveComment($commentId: String!) {
		removeComment(commentId: $commentId) {
			_id
		}
	}
`);
