import { graphql } from '@/gql';

export const GET_BOARD_ARTICLES = graphql(`
	query GetBoardArticles($input: BoardArticlesInquiry!) {
		getBoardArticles(input: $input) {
			list {
				...ArticleFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment ArticleFields on BoardArticle {
		_id
		articleCategory
		articleStatus
		articleLanguage
		articleTitle
		articleLikes
		articleComments
		createdAt
		isMine
		meLiked
		writer {
			...WriterFields
		}
	}
	fragment WriterFields on Writer {
		name
		memberType
		agentId
	}
`);

export const GET_BOARD_ARTICLE = graphql(`
	query GetBoardArticle($articleId: String!) {
		getBoardArticle(articleId: $articleId) {
			...ArticleFields
			articleContent
		}
	}
`);

export const GET_COMMENTS = graphql(`
	query GetComments($input: CommentsInquiry!) {
		getComments(input: $input) {
			list {
				...CommentFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment CommentFields on Comment {
		_id
		commentContent
		createdAt
		isMine
		writer {
			...WriterFields
		}
	}
`);

export const GET_PUBLIC_STATS = graphql(`
	query GetPublicStats {
		getPublicStats {
			minimum
			byCaseType {
				key
				workers
			}
			byRegion {
				key
				workers
			}
			byIndustry {
				key
				workers
			}
		}
	}
`);
