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
	}
`);
