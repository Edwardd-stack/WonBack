import { graphql } from '@/gql';

// The token never reaches the browser: `accessToken` is asked for only by the login forms,
// and app/api/graphql moves it into a cookie.

export const SIGN_UP = graphql(`
	mutation Signup($input: MemberInput!) {
		signup(input: $input) {
			_id
			memberType
			accessToken
		}
	}
`);

export const LOGIN = graphql(`
	mutation Login($input: LoginInput!) {
		login(input: $input) {
			_id
			memberType
			accessToken
		}
	}
`);

export const AGREE_PRIVACY_CONSENT = graphql(`
	mutation AgreePrivacyConsent($input: PrivacyConsentInput!) {
		agreePrivacyConsent(input: $input) {
			_id
			consentType
			consentVersion
			consentAgreedAt
			consentWithdrawnAt
		}
	}
`);

export const WITHDRAW_PRIVACY_CONSENT = graphql(`
	mutation WithdrawPrivacyConsent($consentType: PrivacyConsentType!) {
		withdrawPrivacyConsent(consentType: $consentType) {
			_id
			consentWithdrawnAt
		}
	}
`);

export const CREATE_WORKPLACE = graphql(`
	mutation CreateWorkplace($input: WorkplaceInput!) {
		createWorkplace(input: $input) {
			...WorkplaceFields
		}
	}
`);

export const UPDATE_WORKPLACE = graphql(`
	mutation UpdateWorkplace($input: WorkplaceUpdate!) {
		updateWorkplace(input: $input) {
			...WorkplaceFields
		}
	}
`);

export const REMOVE_WORKPLACE = graphql(`
	mutation RemoveWorkplace($workplaceId: String!) {
		removeWorkplace(workplaceId: $workplaceId) {
			_id
		}
	}
`);

export const CLOCK_IN = graphql(`
	mutation ClockIn($workplaceId: String!) {
		clockIn(workplaceId: $workplaceId) {
			...WorkLogFields
		}
	}
`);

export const CLOCK_OUT = graphql(`
	mutation ClockOut($workLogId: String!) {
		clockOut(workLogId: $workLogId) {
			...WorkLogFields
		}
	}
`);

export const UNDO_CLOCK_OUT = graphql(`
	mutation UndoClockOut($workLogId: String!) {
		undoClockOut(workLogId: $workLogId) {
			...WorkLogFields
		}
	}
`);

export const CREATE_WORK_LOG = graphql(`
	mutation CreateWorkLog($input: WorkLogInput!) {
		createWorkLog(input: $input) {
			...WorkLogFields
		}
	}
`);

export const UPDATE_WORK_LOG = graphql(`
	mutation UpdateWorkLog($input: WorkLogUpdate!) {
		updateWorkLog(input: $input) {
			...WorkLogFields
		}
	}
`);

export const REMOVE_WORK_LOG = graphql(`
	mutation RemoveWorkLog($workLogId: String!) {
		removeWorkLog(workLogId: $workLogId) {
			_id
		}
	}
`);

export const UPLOAD_EVIDENCE = graphql(`
	mutation UploadEvidence($file: Upload!, $input: EvidenceInput!) {
		evidenceUploader(file: $file, input: $input) {
			...EvidenceFields
		}
	}
`);

export const EXTRACT_EVIDENCE = graphql(`
	mutation ExtractEvidence($evidenceId: String!) {
		extractEvidence(evidenceId: $evidenceId) {
			...EvidenceFields
		}
	}
`);

export const CONFIRM_EVIDENCE_DATA = graphql(`
	mutation ConfirmEvidenceData($input: EvidenceDataConfirmInput!) {
		confirmEvidenceData(input: $input) {
			...EvidenceFields
		}
	}
`);

export const REMOVE_EVIDENCE = graphql(`
	mutation RemoveEvidence($evidenceId: String!) {
		removeEvidence(evidenceId: $evidenceId) {
			_id
		}
	}
`);

export const CREATE_CASE = graphql(`
	mutation CreateCase($input: CaseInput!) {
		createCase(input: $input) {
			...CaseFields
		}
	}
`);

export const UPDATE_CASE = graphql(`
	mutation UpdateCase($input: CaseUpdate!) {
		updateCase(input: $input) {
			...CaseFields
		}
	}
`);

export const REMOVE_CASE = graphql(`
	mutation RemoveCase($caseId: String!) {
		removeCase(caseId: $caseId) {
			_id
		}
	}
`);

export const CLOSE_CASE = graphql(`
	mutation CloseCase($caseId: String!) {
		closeCase(caseId: $caseId) {
			...CaseFields
		}
	}
`);

export const MARK_CASE_FILED = graphql(`
	mutation MarkCaseFiled($input: CaseFiledInput!) {
		markCaseFiled(input: $input) {
			...CaseFields
		}
	}
`);

export const RESOLVE_CASE = graphql(`
	mutation ResolveCase($input: CaseResolveInput!) {
		resolveCase(input: $input) {
			...CaseFields
		}
	}
`);

export const CALCULATE_WAGE = graphql(`
	mutation CalculateWage($caseId: String!) {
		calculateWage(caseId: $caseId) {
			...WageCalculationFields
		}
	}
`);

export const CREATE_PETITION = graphql(`
	mutation CreatePetition($input: PetitionInput!) {
		createPetition(input: $input) {
			...PetitionFields
		}
	}
`);

export const UPDATE_PETITION = graphql(`
	mutation UpdatePetition($input: PetitionUpdate!) {
		updatePetition(input: $input) {
			...PetitionFields
		}
	}
`);

export const TRANSLATE_PETITION = graphql(`
	mutation TranslatePetition($petitionId: String!) {
		translatePetition(petitionId: $petitionId) {
			...PetitionFields
		}
	}
`);

export const CONFIRM_PETITION = graphql(`
	mutation ConfirmPetition($input: PetitionConfirmInput!) {
		confirmPetition(input: $input) {
			...PetitionFields
		}
	}
`);

export const READ_NOTIFICATION = graphql(`
	mutation ReadNotification($notificationId: String!) {
		readNotification(notificationId: $notificationId) {
			_id
			notificationStatus
		}
	}
`);

export const READ_ALL_NOTIFICATIONS = graphql(`
	mutation ReadAllNotifications {
		readAllNotifications
	}
`);
