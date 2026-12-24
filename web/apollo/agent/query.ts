import { graphql } from '@/gql';

export const GET_AGENTS = graphql(`
	query GetAgents($input: AgentsInquiry!) {
		getAgents(input: $input) {
			list {
				...AgentFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment AgentFields on AgentProfile {
		_id
		memberId
		agentStatus
		agentType
		agentName
		agentOrganization
		agentLanguages
		agentRegions
		agentCaseTypes
		agentIntro
		agentLikes
		meLiked
		agentVersion
	}
`);

export const GET_AGENT = graphql(`
	query GetAgent($agentId: String!) {
		getAgent(agentId: $agentId) {
			...AgentFields
		}
	}
`);

export const GET_MY_AGENT_PROFILE = graphql(`
	query GetMyAgentProfile {
		getMyAgentProfile {
			...AgentFields
			agentLicenseNo
			agentStatusReason
		}
	}
`);

export const GET_OPEN_CASES = graphql(`
	query GetOpenCases($input: OpenCasesInquiry!) {
		getOpenCases(input: $input) {
			list {
				...CaseSummaryFields
			}
			metaCounter {
				total
			}
		}
	}
`);

export const GET_MY_CONSULTATIONS = graphql(`
	query GetMyConsultations($input: ConsultationsInquiry!) {
		getMyConsultations(input: $input) {
			list {
				...ConsultationFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment ConsultationFields on Consultation {
		_id
		caseId
		agentId
		requestedBy
		consultationStatus
		consentScopes
		consentGivenAt
		consentRevokedAt
		consultationMessage
		createdAt
		workerNick
		agentName
		agentType
		unreadMessages
		caseSummary {
			...CaseSummaryFields
		}
	}
`);

export const GET_CONSULTATION = graphql(`
	query GetConsultation($consultationId: String!) {
		getConsultation(consultationId: $consultationId) {
			...ConsultationFields
		}
	}
`);

export const GET_MESSAGES = graphql(`
	query GetMessages($input: MessagesInquiry!) {
		getMessages(input: $input) {
			list {
				...MessageFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment MessageFields on ConsultationMessage {
		_id
		senderId
		messageContent
		messageTranslations {
			language
			text
		}
		readAt
		createdAt
	}
`);
