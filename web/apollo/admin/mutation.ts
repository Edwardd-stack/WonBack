import { graphql } from '@/gql';

export const UPDATE_MEMBER_BY_ADMIN = graphql(`
	mutation UpdateMemberByAdmin($input: MemberUpdateByAdmin!) {
		updateMemberByAdmin(input: $input) {
			_id
			memberStatus
		}
	}
`);

export const CREATE_NOTICE = graphql(`
	mutation CreateNoticeByAdmin($input: NoticeInput!) {
		createNoticeByAdmin(input: $input) {
			_id
		}
	}
`);

export const UPDATE_NOTICE = graphql(`
	mutation UpdateNoticeByAdmin($input: NoticeUpdate!) {
		updateNoticeByAdmin(input: $input) {
			_id
		}
	}
`);

export const REMOVE_NOTICE = graphql(`
	mutation RemoveNoticeByAdmin($noticeId: String!) {
		removeNoticeByAdmin(noticeId: $noticeId) {
			_id
		}
	}
`);

export const CREATE_WAGE_RULE = graphql(`
	mutation CreateWageRuleByAdmin($input: WageRuleInput!) {
		createWageRuleByAdmin(input: $input) {
			_id
		}
	}
`);

export const UPDATE_WAGE_RULE = graphql(`
	mutation UpdateWageRuleByAdmin($input: WageRuleUpdate!) {
		updateWageRuleByAdmin(input: $input) {
			_id
		}
	}
`);

export const VERIFY_AGENT = graphql(`
	mutation VerifyAgentProfileByAdmin($input: AgentVerifyInput!) {
		verifyAgentProfileByAdmin(input: $input) {
			_id
			agentStatus
		}
	}
`);

export const CLOSE_CASE_BY_ADMIN = graphql(`
	mutation CloseCaseByAdmin($caseId: String!) {
		closeCaseByAdmin(caseId: $caseId) {
			...CaseSummaryFields
		}
	}
`);

export const UPDATE_ARTICLE_BY_ADMIN = graphql(`
	mutation UpdateBoardArticleByAdmin($input: BoardArticleStatusInput!) {
		updateBoardArticleByAdmin(input: $input) {
			...ArticleFields
		}
	}
`);

export const REMOVE_COMMENT_BY_ADMIN = graphql(`
	mutation RemoveCommentByAdmin($commentId: String!) {
		removeCommentByAdmin(commentId: $commentId) {
			_id
		}
	}
`);
