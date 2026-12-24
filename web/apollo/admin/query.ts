import { graphql } from '@/gql';

export const GET_ALL_MEMBERS = graphql(`
	query GetAllMembersByAdmin($input: MembersInquiry!) {
		getAllMembersByAdmin(input: $input) {
			list {
				_id
				memberNick
				memberType
				memberStatus
				memberLanguage
				createdAt
			}
			metaCounter {
				total
			}
		}
	}
`);

export const GET_ALL_CASES = graphql(`
	query GetAllCasesByAdmin($input: AllCasesInquiry!) {
		getAllCasesByAdmin(input: $input) {
			list {
				...CaseSummaryFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment CaseSummaryFields on CaseSummary {
		_id
		caseStatus
		caseTypes
		caseRegion
		caseIndustry
		caseLanguage
		caseAmountRange
		casePeriodMonths
		meLiked
	}
`);

export const GET_ALL_AGENTS = graphql(`
	query GetAllAgentProfilesByAdmin($input: AllAgentsInquiry!) {
		getAllAgentProfilesByAdmin(input: $input) {
			list {
				...AgentFields
				agentLicenseNo
				agentStatusReason
			}
			metaCounter {
				total
			}
		}
	}
`);

export const GET_ALL_ARTICLES = graphql(`
	query GetAllBoardArticlesByAdmin($input: AllBoardArticlesInquiry!) {
		getAllBoardArticlesByAdmin(input: $input) {
			list {
				...ArticleFields
			}
			metaCounter {
				total
			}
		}
	}
`);

export const GET_DASHBOARD_STATS = graphql(`
	query GetDashboardStatsByAdmin {
		getDashboardStatsByAdmin {
			members
			newMembers
			waitingAgents
			openCases
			activeConsultations
			articles
			aiRequests
		}
	}
`);
