import { graphql } from '@/gql';

export const GET_MY_PROFILE = graphql(`
	query GetMyProfile {
		getMyProfile {
			_id
			memberNick
			memberPhone
			memberType
			memberLanguage
		}
	}
`);

export const GET_MY_PRIVACY_CONSENTS = graphql(`
	query GetMyPrivacyConsents {
		getMyPrivacyConsents {
			_id
			consentType
			consentVersion
			consentAgreedAt
			consentWithdrawnAt
		}
	}
`);

export const GET_UNREAD_COUNT = graphql(`
	query GetUnreadNotificationCount {
		getUnreadNotificationCount
	}
`);

export const GET_NOTIFICATIONS = graphql(`
	query GetNotifications($input: NotificationsInquiry!) {
		getNotifications(input: $input) {
			list {
				_id
				notificationType
				notificationStatus
				notificationGroup
				notificationRefId
				notificationDate
				createdAt
			}
			metaCounter {
				total
			}
		}
	}
`);

export const GET_MY_WORKPLACES = graphql(`
	query GetMyWorkplaces($input: OrdinaryInquiry!) {
		getMyWorkplaces(input: $input) {
			list {
				...WorkplaceFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment WorkplaceFields on Workplace {
		_id
		workplaceName
		workplaceAddress
		workplaceRegion
		workplaceIndustry
		workplaceSize
		workplaceExemptType
		employerName
		employerPhone
		wageType
		wageAmount
		wageAllowances {
			name
			amount
			isOrdinary
		}
		wageIncludesWeeklyHoliday
		weeklyHours
		workDays
		weeklyHolidayDay
		payDay
		payMonthOffset
		breakMinutes
		hasContract
		contractMonths
		probationMonths
		overtimeClause
		isSimpleLabor
		hasDepartureInsurance
		startedAt
		endedAt
	}
`);

export const GET_WORK_LOGS = graphql(`
	query GetWorkLogs($input: WorkLogsInquiry!) {
		getWorkLogs(input: $input) {
			list {
				...WorkLogFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment WorkLogFields on WorkLog {
		_id
		workplaceId
		workDate
		workStatus
		workStartAt
		workEndAt
		workBreakMinutes
		workDayType
		workMemo
		workSource
		workHistory {
			workDate
			workStatus
			workStartAt
			workEndAt
			workBreakMinutes
			changedAt
		}
		updatedAt
	}
`);

export const GET_WORK_LOG_SUMMARY = graphql(`
	query GetWorkLogSummary($input: WorkLogSummaryInput!) {
		getWorkLogSummary(input: $input) {
			month
			workedMinutes
			regularMinutes
			overtimeMinutes
			holidayMinutes
			nightMinutes
			workedDays
			absentDays
			paidLeaveDays
			employerClosedDays
			openShifts
			needsWorkplaceSize
			days {
				date
				regularMinutes
				overtimeMinutes
				holidayMinutes
				nightMinutes
			}
		}
	}
`);

export const GET_EVIDENCES = graphql(`
	query GetEvidences($input: EvidencesInquiry!) {
		getEvidences(input: $input) {
			list {
				...EvidenceFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment EvidenceFields on Evidence {
		_id
		workplaceId
		caseId
		evidenceType
		evidenceTitle
		evidenceDate
		evidenceMime
		evidenceSize
		createdAt
		aiStatus
		aiData {
			...EvidenceValues
		}
		confirmedData {
			...EvidenceValues
		}
	}
	fragment EvidenceValues on EvidenceData {
		month
		grossAmount
		netAmount
		wageType
		wageAmount
		weeklyHours
		breakMinutes
		payDay
		startedAt
	}
`);

export const GET_EVIDENCE_URL = graphql(`
	query GetEvidenceUrl($evidenceId: String!) {
		getEvidenceUrl(evidenceId: $evidenceId) {
			url
			expiresAt
		}
	}
`);

export const GET_MY_CASES = graphql(`
	query GetMyCases($input: MyCasesInquiry!) {
		getMyCases(input: $input) {
			list {
				...CaseFields
			}
			metaCounter {
				total
			}
		}
	}
	fragment CaseFields on Case {
		_id
		workplaceId
		caseTypes
		caseStatus
		caseLanguage
		casePeriodStart
		casePeriodEnd
		caseReportedAmount
		casePayments {
			month
			amount
		}
		caseSeverancePaid
		caseDesc
		caseCalcAmount
		caseCalcVersion
		caseExpireAt
		caseSettledAmount
		filedAt
		resolvedAt
		createdAt
		updatedAt
	}
`);

export const GET_CASE = graphql(`
	query GetCase($caseId: String!) {
		getCase(caseId: $caseId) {
			...CaseFields
		}
	}
`);

export const GET_CASE_EVENTS = graphql(`
	query GetCaseEvents($input: CaseEventsInquiry!) {
		getCaseEvents(input: $input) {
			list {
				_id
				actorId
				eventType
				fromStatus
				toStatus
				createdAt
			}
			metaCounter {
				total
			}
		}
	}
`);

export const GET_WAGE_CALCULATIONS = graphql(`
	query GetWageCalculations($caseId: String!) {
		getWageCalculations(caseId: $caseId) {
			...WageCalculationFields
		}
	}
	fragment WageCalculationFields on WageCalculation {
		_id
		caseId
		calcVersion
		calcAsOf
		calcEngineVersion
		createdAt
		calcScenarios {
			assumedSize
			assumptions
			warnings {
				code
				dates
			}
			items {
				type
				month
				amount
				alternativeAmount
				hourlyRate
				minutes
				multiplier
				needsReview
				sources {
					title
					url
				}
			}
			months {
				month
				dueAmount
				paidAmount
				difference
				dueAt
				expireAt
				isExpired
				estimatedInterest
			}
			severance {
				dueAmount
				paidAmount
				difference
				dueAt
				expireAt
				isExpired
			}
			totals {
				due
				paid
				difference
				needsReview
				estimatedInterest
			}
		}
	}
`);

export const GET_PETITIONS = graphql(`
	query GetPetitions($caseId: String!) {
		getPetitions(caseId: $caseId) {
			...PetitionFields
		}
	}
	fragment PetitionFields on Petition {
		_id
		caseId
		calcVersion
		petitionStatus
		petitionLanguage
		petitionStory
		petitionContentKo
		petitionBackTranslation
		petitionVersion
		confirmedAt
		updatedAt
	}
`);

export const GET_PETITION_PDF = graphql(`
	query GetPetitionPdf($petitionId: String!) {
		getPetitionPdf(petitionId: $petitionId) {
			url
			expiresAt
		}
	}
`);

export const GET_WAGE_RULES = graphql(`
	query GetWageRules {
		getWageRules {
			_id
			effectiveFrom
			effectiveTo
			minHourlyWage
			overtimeRate
			nightRate
			holidayRate
			holidayOver8Rate
			probationMinRate
			lateInterestRate
			limitationYears
			ruleSourceUrls
			ruleCheckedAt
			ruleUsedAt
		}
	}
`);

export const GET_NOTICES = graphql(`
	query GetNotices($input: NoticesInquiry!) {
		getNotices(input: $input) {
			list {
				_id
				noticeCategory
				noticeStatus
				noticeLanguage
				noticeTitle
				noticeContent
				createdAt
			}
			metaCounter {
				total
			}
		}
	}
`);
