import { graphql } from '@/gql';

export const CREATE_AGENT_PROFILE = graphql(`
	mutation CreateAgentProfile($input: AgentProfileInput!) {
		createAgentProfile(input: $input) {
			...AgentFields
		}
	}
`);

export const UPDATE_AGENT_PROFILE = graphql(`
	mutation UpdateAgentProfile($input: AgentProfileUpdate!) {
		updateAgentProfile(input: $input) {
			...AgentFields
		}
	}
`);

export const LIKE_AGENT = graphql(`
	mutation LikeTargetAgent($agentId: String!) {
		likeTargetAgent(agentId: $agentId) {
			...AgentFields
		}
	}
`);

export const LIKE_CASE = graphql(`
	mutation LikeTargetCase($caseId: String!) {
		likeTargetCase(caseId: $caseId) {
			...CaseSummaryFields
		}
	}
`);

export const SUBMIT_CASE = graphql(`
	mutation SubmitCase($caseId: String!) {
		submitCase(caseId: $caseId) {
			...CaseFields
		}
	}
`);

export const WITHDRAW_CASE = graphql(`
	mutation WithdrawCase($caseId: String!) {
		withdrawCase(caseId: $caseId) {
			...CaseFields
		}
	}
`);

export const REQUEST_CONSULTATION = graphql(`
	mutation RequestConsultation($input: ConsultationRequestInput!) {
		requestConsultation(input: $input) {
			...ConsultationFields
		}
	}
`);

export const PROPOSE_CONSULTATION = graphql(`
	mutation ProposeConsultation($input: ConsultationProposalInput!) {
		proposeConsultation(input: $input) {
			...ConsultationFields
		}
	}
`);

export const ACCEPT_CONSULTATION = graphql(`
	mutation AcceptConsultation($input: ConsultationAcceptInput!) {
		acceptConsultation(input: $input) {
			...ConsultationFields
		}
	}
`);

export const REJECT_CONSULTATION = graphql(`
	mutation RejectConsultation($consultationId: String!) {
		rejectConsultation(consultationId: $consultationId) {
			...ConsultationFields
		}
	}
`);

export const CANCEL_CONSULTATION = graphql(`
	mutation CancelConsultation($consultationId: String!) {
		cancelConsultation(consultationId: $consultationId) {
			...ConsultationFields
		}
	}
`);

export const REVOKE_CONSENT = graphql(`
	mutation RevokeConsent($consultationId: String!) {
		revokeConsent(consultationId: $consultationId) {
			...ConsultationFields
		}
	}
`);

export const FINISH_CONSULTATION = graphql(`
	mutation FinishConsultation($consultationId: String!) {
		finishConsultation(consultationId: $consultationId) {
			...ConsultationFields
		}
	}
`);

export const REVIEW_PETITION = graphql(`
	mutation ReviewPetition($input: PetitionReviewInput!) {
		reviewPetition(input: $input) {
			...PetitionFields
		}
	}
`);

export const CREATE_MESSAGE = graphql(`
	mutation CreateMessage($input: MessageInput!) {
		createMessage(input: $input) {
			...MessageFields
		}
	}
`);

export const READ_MESSAGES = graphql(`
	mutation ReadMessages($consultationId: String!) {
		readMessages(consultationId: $consultationId)
	}
`);

export const TRANSLATE_MESSAGE = graphql(`
	mutation TranslateMessage($input: MessageTranslateInput!) {
		translateMessage(input: $input) {
			...MessageFields
		}
	}
`);
