/* eslint-disable */
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type AgentProfileInput = {
  agentCaseTypes: Array<CaseType>;
  agentIntro: string;
  agentLanguages: Array<Language>;
  /** Licence number, or the registration number of a support centre */
  agentLicenseNo: string;
  /** Shown to members */
  agentName: string;
  agentOrganization: string;
  agentRegions: Array<Region>;
  agentType: AgentType;
};

/** A change of the type, name, organization or licence number is verified again */
export type AgentProfileUpdate = {
  agentCaseTypes?: Array<CaseType> | null | undefined;
  agentIntro?: string | null | undefined;
  agentLanguages?: Array<Language> | null | undefined;
  /** Licence number, or the registration number of a support centre */
  agentLicenseNo?: string | null | undefined;
  /** Shown to members */
  agentName?: string | null | undefined;
  agentOrganization?: string | null | undefined;
  agentRegions?: Array<Region> | null | undefined;
  agentType?: AgentType | null | undefined;
};

export type AgentStatus =
  | 'PENDING'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'VERIFIED';

export type AgentType =
  | 'LABOR_ATTORNEY'
  | 'LAWYER'
  | 'SUPPORT_CENTER';

export type AgentVerifyInput = {
  _id: string;
  agentStatus: AgentStatus;
  /** Required unless VERIFIED. The specialist can read it */
  agentStatusReason?: string | null | undefined;
  /** Version of the profile that the admin has seen */
  agentVersion: number;
};

export type AgentsInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: AgentsSearch;
};

export type AgentsSearch = {
  agentCaseType?: CaseType | null | undefined;
  agentLanguage?: Language | null | undefined;
  agentRegion?: Region | null | undefined;
  agentType?: AgentType | null | undefined;
  /** Only the specialists that the member has saved */
  isLiked?: boolean | null | undefined;
  /** Part of the name or the organization */
  text?: string | null | undefined;
};

export type AiStatus =
  | 'DONE'
  | 'FAILED'
  | 'NONE'
  | 'PROCESSING';

export type AllAgentsInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: AllAgentsSearch;
};

export type AllAgentsSearch = {
  agentStatus?: AgentStatus | null | undefined;
};

export type AllBoardArticlesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: AllBoardArticlesSearch;
};

export type AllBoardArticlesSearch = {
  articleCategory?: BoardArticleCategory | null | undefined;
  articleStatus?: BoardArticleStatus | null | undefined;
};

export type AllCasesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: AllCasesSearch;
};

export type AllCasesSearch = {
  caseIndustry?: Industry | null | undefined;
  caseRegion?: Region | null | undefined;
  caseStatus?: CaseStatus | null | undefined;
};

export type BoardArticleCategory =
  | 'FREE'
  | 'GUIDE'
  | 'NEWS'
  | 'QUESTION';

export type BoardArticleInput = {
  /** GUIDE and NEWS are written by admins */
  articleCategory: BoardArticleCategory;
  articleContent: string;
  articleLanguage: Language;
  articleTitle: string;
};

export type BoardArticleStatus =
  | 'ACTIVE'
  | 'DELETE'
  | 'HOLD';

export type BoardArticleStatusInput = {
  _id: string;
  articleStatus: BoardArticleStatus;
};

export type BoardArticleUpdate = {
  _id: string;
  articleCategory?: BoardArticleCategory | null | undefined;
  articleContent?: string | null | undefined;
  articleLanguage?: Language | null | undefined;
  articleTitle?: string | null | undefined;
};

export type BoardArticlesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: BoardArticlesSearch;
  /** createdAt | articleLikes */
  sort?: string | null | undefined;
};

export type BoardArticlesSearch = {
  articleCategory?: BoardArticleCategory | null | undefined;
  articleLanguage?: Language | null | undefined;
  /** Written by the reader */
  isMine?: boolean | null | undefined;
  /** Part of the title or the text */
  text?: string | null | undefined;
};

export type CaseAmountRange =
  | 'FROM_1M_TO_3M'
  | 'FROM_3M_TO_5M'
  | 'FROM_5M_TO_10M'
  | 'OVER_10M'
  | 'UNDER_1M';

export type CaseEventType =
  | 'CALCULATED'
  | 'CASE_VIEWED'
  | 'CONSENT_GIVEN'
  | 'CONSENT_REVOKED'
  | 'EVIDENCE_VIEWED'
  | 'PETITION_CONFIRMED'
  | 'STATUS_CHANGED';

export type CaseEventsInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: CaseEventsSearch;
};

export type CaseEventsSearch = {
  caseId: string;
  eventType?: CaseEventType | null | undefined;
};

export type CaseFiledInput = {
  _id: string;
  /** Korean day on which the worker filed, YYYY-MM-DD */
  filedAt: string;
};

export type CaseInput = {
  caseDesc?: string | null | undefined;
  caseLanguage: Language;
  /** A month that is left out counts as unknown */
  casePayments?: Array<CasePaymentInput> | null | undefined;
  /** YYYY-MM-DD: the last day of a finished month, or the last working day */
  casePeriodEnd: string;
  /** YYYY-MM-DD: the first day of a month, or the first working day */
  casePeriodStart: string;
  /** Difference in won, as the worker sees it. 0 = only checking */
  caseReportedAmount: number;
  /** Severance pay already received. null = unknown */
  caseSeverancePaid?: number | null | undefined;
  caseTypes: Array<CaseType>;
  workplaceId: string;
};

export type CasePaymentInput = {
  /** Won, gross: before tax and insurance (세전) */
  amount: number;
  /** Month of the work, YYYY-MM, also when it was paid later */
  month: string;
};

export type CaseResolveInput = {
  _id: string;
  /** Won, agreed and paid. 0 = the pay was correct */
  caseSettledAmount: number;
};

export type CaseStatus =
  | 'CLOSED'
  | 'DELETE'
  | 'DRAFT'
  | 'FILED'
  | 'MATCHED'
  | 'RESOLVED'
  | 'SUBMITTED';

export type CaseType =
  | 'BASE_WAGE'
  | 'DEDUCTION'
  | 'HOLIDAY'
  | 'MIN_WAGE_SHORTFALL'
  | 'NIGHT'
  | 'OVERTIME'
  | 'SEVERANCE'
  | 'SHUTDOWN_ALLOWANCE'
  | 'WEEKLY_HOLIDAY';

export type CaseUpdate = {
  _id: string;
  caseDesc?: string | null | undefined;
  caseLanguage?: Language | null | undefined;
  /** Replaces the whole list */
  casePayments?: Array<CasePaymentInput> | null | undefined;
  casePeriodEnd?: string | null | undefined;
  casePeriodStart?: string | null | undefined;
  caseReportedAmount?: number | null | undefined;
  /** Severance pay already received. null = unknown */
  caseSeverancePaid?: number | null | undefined;
  caseTypes?: Array<CaseType> | null | undefined;
};

export type CommentInput = {
  articleId: string;
  commentContent: string;
};

export type CommentUpdate = {
  _id: string;
  commentContent: string;
};

export type CommentsInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: CommentsSearch;
};

export type CommentsSearch = {
  articleId: string;
};

export type ConsentScope =
  | 'CASE_DETAIL'
  | 'EVIDENCE'
  | 'PETITION'
  | 'WORK_LOG';

export type ConsultationAcceptInput = {
  _id: string;
  /** Required from the worker, who decides what to share */
  consentScopes?: Array<ConsentScope> | null | undefined;
};

export type ConsultationProposalInput = {
  caseId: string;
  consultationMessage: string;
};

export type ConsultationRequestInput = {
  /** memberId of a verified specialist */
  agentId: string;
  caseId: string;
  /** What the specialist may see after accepting. CASE_DETAIL is required */
  consentScopes: Array<ConsentScope>;
  consultationMessage: string;
};

export type ConsultationStatus =
  | 'ACCEPTED'
  | 'CANCELED'
  | 'FINISHED'
  | 'REJECTED'
  | 'REQUESTED';

export type ConsultationsInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: ConsultationsSearch;
};

export type ConsultationsSearch = {
  caseId?: string | null | undefined;
  consultationStatus?: ConsultationStatus | null | undefined;
};

export type Direction =
  | 'ASC'
  | 'DESC';

export type EvidenceDataConfirmInput = {
  _id: string;
  data: EvidenceDataInput;
};

export type EvidenceDataInput = {
  /** Contract: break in a working day, minutes */
  breakMinutes?: number | null | undefined;
  /** Payslip: total before tax and deductions, won */
  grossAmount?: number | null | undefined;
  /** Payslip: month of the wage, YYYY-MM */
  month?: string | null | undefined;
  /** Payslip: amount paid out, won */
  netAmount?: number | null | undefined;
  /** Contract: day of the month */
  payDay?: number | null | undefined;
  /** Contract: first working day */
  startedAt?: string | null | undefined;
  /** Contract: won per hour, day or month */
  wageAmount?: number | null | undefined;
  /** Contract */
  wageType?: WageType | null | undefined;
  /** Contract: agreed hours per week */
  weeklyHours?: number | null | undefined;
};

export type EvidenceInput = {
  caseId?: string | null | undefined;
  /** Date on the document, YYYY-MM-DD */
  evidenceDate?: string | null | undefined;
  /** The worker has hidden registration and passport numbers. Must be true */
  evidenceMaskConfirmed: boolean;
  evidenceTitle: string;
  evidenceType: EvidenceType;
  workplaceId: string;
};

export type EvidenceSearch = {
  caseId?: string | null | undefined;
  evidenceType?: EvidenceType | null | undefined;
  workplaceId?: string | null | undefined;
};

export type EvidenceType =
  | 'BANK_RECORD'
  | 'CHAT'
  | 'CONTRACT'
  | 'ETC'
  | 'PAYSLIP'
  | 'PHOTO'
  | 'SCHEDULE';

export type EvidencesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: EvidenceSearch;
};

export type ExemptType =
  | 'AGRI_LIVESTOCK_FISHERY'
  | 'MANAGER'
  | 'NONE'
  | 'SURVEILLANCE_APPROVED'
  | 'UNKNOWN';

export type Industry =
  | 'AGRICULTURE'
  | 'CONSTRUCTION'
  | 'ETC'
  | 'FISHERY'
  | 'LOGISTICS'
  | 'MANUFACTURING'
  | 'RESTAURANT'
  | 'SERVICE';

export type Language =
  | 'EN'
  | 'KO'
  | 'RU'
  | 'UZ'
  | 'VI';

export type LoginInput = {
  memberNick: string;
  memberPassword: string;
};

export type MiSearch = {
  memberStatus?: MemberStatus | null | undefined;
  memberType?: MemberType | null | undefined;
  /** Part of the member nick */
  text?: string | null | undefined;
};

export type MemberInput = {
  /** The member confirms being 18 or older */
  memberAdultConfirmed: boolean;
  memberLanguage: Language;
  memberNick: string;
  memberPassword: string;
  memberPhone: string;
  /** USER (default) or AGENT */
  memberType?: MemberType | null | undefined;
};

export type MemberStatus =
  | 'ACTIVE'
  | 'BLOCK'
  | 'DELETE';

export type MemberType =
  | 'ADMIN'
  | 'AGENT'
  | 'USER';

export type MemberUpdateByAdmin = {
  _id: string;
  memberStatus: MemberStatus;
};

export type MembersInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: MiSearch;
  sort?: string | null | undefined;
};

export type MessageInput = {
  consultationId: string;
  messageContent: string;
};

export type MessageTranslateInput = {
  _id: string;
  language: Language;
};

export type MessagesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: MessagesSearch;
};

export type MessagesSearch = {
  consultationId: string;
};

export type MyCasesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: MyCasesSearch;
};

export type MyCasesSearch = {
  caseStatus?: CaseStatus | null | undefined;
  workplaceId?: string | null | undefined;
};

export type NoticeCategory =
  | 'FAQ'
  | 'NOTICE'
  | 'TERMS';

export type NoticeInput = {
  noticeCategory: NoticeCategory;
  noticeContent: string;
  noticeLanguage: Language;
  /** HOLD (default) is not shown to members */
  noticeStatus?: NoticeStatus | null | undefined;
  noticeTitle: string;
};

export type NoticeSearch = {
  noticeCategory?: NoticeCategory | null | undefined;
  noticeLanguage?: Language | null | undefined;
  /** Admins only. Everyone else sees ACTIVE */
  noticeStatus?: NoticeStatus | null | undefined;
};

export type NoticeStatus =
  | 'ACTIVE'
  | 'DELETE'
  | 'HOLD';

export type NoticeUpdate = {
  _id: string;
  noticeCategory?: NoticeCategory | null | undefined;
  noticeContent?: string | null | undefined;
  noticeLanguage?: Language | null | undefined;
  noticeStatus?: NoticeStatus | null | undefined;
  noticeTitle?: string | null | undefined;
};

export type NoticesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: NoticeSearch;
};

export type NotificationGroup =
  | 'ARTICLE'
  | 'CASE'
  | 'CONSULTATION'
  | 'MEMBER'
  | 'WORK_LOG';

export type NotificationSearch = {
  notificationStatus?: NotificationStatus | null | undefined;
};

export type NotificationStatus =
  | 'READ'
  | 'WAIT';

export type NotificationType =
  | 'AGENT_VERIFIED'
  | 'CASE_STATUS'
  | 'COMMENT'
  | 'CONSULTATION'
  | 'DEADLINE'
  | 'LIKE'
  | 'MESSAGE'
  | 'OPEN_SHIFT';

export type NotificationsInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: NotificationSearch;
};

export type OpenCasesInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: OpenCasesSearch;
};

export type OpenCasesSearch = {
  caseIndustry?: Industry | null | undefined;
  caseLanguage?: Language | null | undefined;
  caseRegion?: Region | null | undefined;
  caseType?: CaseType | null | undefined;
  /** Only the cases that the specialist has saved */
  isLiked?: boolean | null | undefined;
};

export type OrdinaryInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
};

export type PetitionConfirmInput = {
  _id: string;
  /** Version of the calculation that the worker has seen in the preview */
  calcVersion: number;
  /** petitionVersion of the text that the worker has seen in the preview */
  petitionVersion: number;
};

export type PetitionInput = {
  caseId: string;
  /** The same in Korean. Not needed when the story is in Korean */
  petitionContentKo?: string | null | undefined;
  /** Language of petitionStory */
  petitionLanguage: Language;
  /** In the own words of the worker, in any language */
  petitionStory: string;
};

export type PetitionReviewInput = {
  _id: string;
  petitionContentKo: string;
};

export type PetitionStatus =
  | 'CONFIRMED'
  | 'DRAFT';

export type PetitionUpdate = {
  _id: string;
  petitionContentKo?: string | null | undefined;
  petitionLanguage?: Language | null | undefined;
  petitionStory?: string | null | undefined;
  /** If sent, a newer text of a specialist is not overwritten */
  petitionVersion?: number | null | undefined;
};

export type PrivacyConsentInput = {
  consentLanguage: Language;
  consentType: PrivacyConsentType;
  /** Version of the text that was shown */
  consentVersion: string;
};

export type PrivacyConsentType =
  | 'AI_OVERSEAS_TRANSFER'
  | 'SERVICE';

export type Region =
  | 'BUSAN'
  | 'CHUNGBUK'
  | 'CHUNGNAM'
  | 'DAEGU'
  | 'DAEJEON'
  | 'GANGWON'
  | 'GWANGJU'
  | 'GYEONGBUK'
  | 'GYEONGGI'
  | 'GYEONGNAM'
  | 'INCHEON'
  | 'JEJU'
  | 'JEONBUK'
  | 'JEONNAM'
  | 'SEJONG'
  | 'SEOUL'
  | 'ULSAN';

export type WageAllowanceInput = {
  /** Won per month */
  amount: number;
  isOrdinary: boolean;
  name: string;
};

export type WageRuleInput = {
  effectiveFrom: string;
  holidayOver8Rate: number;
  holidayRate: number;
  lateInterestRate: number;
  limitationYears: number;
  minHourlyWage: number;
  nightRate: number;
  overtimeRate: number;
  probationMinRate: number;
  ruleCheckedAt: string;
  ruleSourceUrls: Array<string>;
};

export type WageRuleUpdate = {
  _id: string;
  effectiveFrom?: string | null | undefined;
  holidayOver8Rate?: number | null | undefined;
  holidayRate?: number | null | undefined;
  lateInterestRate?: number | null | undefined;
  limitationYears?: number | null | undefined;
  minHourlyWage?: number | null | undefined;
  nightRate?: number | null | undefined;
  overtimeRate?: number | null | undefined;
  probationMinRate?: number | null | undefined;
  ruleCheckedAt?: string | null | undefined;
  ruleSourceUrls?: Array<string> | null | undefined;
};

export type WageType =
  | 'DAILY'
  | 'HOURLY'
  | 'MONTHLY';

export type Weekday =
  | 'FRI'
  | 'MON'
  | 'SAT'
  | 'SUN'
  | 'THU'
  | 'TUE'
  | 'WED';

export type WorkDayType =
  | 'OFF_DAY'
  | 'PUBLIC_HOLIDAY'
  | 'WEEKLY_HOLIDAY'
  | 'WORKDAY';

export type WorkLogInput = {
  /** Default: the usual break of the workplace */
  workBreakMinutes?: number | null | undefined;
  /** Korean calendar day the shift starts on, YYYY-MM-DD */
  workDate: string;
  /** Default: from the agreed week. Applies to every shift of the day */
  workDayType?: WorkDayType | null | undefined;
  /** Required for WORKED. ISO 8601 with an offset */
  workEndAt?: string | null | undefined;
  workMemo?: string | null | undefined;
  /** Required for WORKED. ISO 8601 with an offset */
  workStartAt?: string | null | undefined;
  workStatus: WorkStatus;
  workplaceId: string;
};

export type WorkLogSearch = {
  /** Only the period of this case. Required for a specialist */
  caseId?: string | null | undefined;
  /** First day, YYYY-MM-DD */
  from?: string | null | undefined;
  /** Last day, YYYY-MM-DD */
  to?: string | null | undefined;
  workplaceId: string;
};

export type WorkLogSummaryInput = {
  /** Korean calendar month, YYYY-MM */
  month: string;
  workplaceId: string;
};

export type WorkLogUpdate = {
  _id: string;
  /** Default: the usual break of the workplace */
  workBreakMinutes?: number | null | undefined;
  /** Korean calendar day the shift starts on, YYYY-MM-DD */
  workDate?: string | null | undefined;
  /** Default: from the agreed week. Applies to every shift of the day */
  workDayType?: WorkDayType | null | undefined;
  /** Required for WORKED. ISO 8601 with an offset */
  workEndAt?: string | null | undefined;
  workMemo?: string | null | undefined;
  /** Required for WORKED. ISO 8601 with an offset */
  workStartAt?: string | null | undefined;
  workStatus?: WorkStatus | null | undefined;
};

export type WorkLogsInquiry = {
  direction?: Direction | null | undefined;
  limit: number;
  page: number;
  search: WorkLogSearch;
};

export type WorkSource =
  | 'CLOCK'
  | 'MANUAL';

export type WorkStatus =
  | 'ABSENT'
  | 'EMPLOYER_CLOSED'
  | 'PAID_LEAVE'
  | 'WORKED';

export type WorkplaceInput = {
  /** Usual free break. Waiting time is not a break */
  breakMinutes: number;
  contractMonths?: number | null | undefined;
  employerName?: string | null | undefined;
  employerPhone?: string | null | undefined;
  /** Last working day, YYYY-MM-DD */
  endedAt?: string | null | undefined;
  hasContract: boolean;
  hasDepartureInsurance?: boolean | null | undefined;
  isSimpleLabor?: boolean | null | undefined;
  overtimeClause?: boolean | null | undefined;
  payDay: number;
  /** 0 = paid in the same month, 1 = in the next month */
  payMonthOffset?: number | null | undefined;
  probationMonths?: number | null | undefined;
  /** First working day, YYYY-MM-DD */
  startedAt: string;
  wageAllowances?: Array<WageAllowanceInput> | null | undefined;
  /** Won per hour, day or month, depending on wageType */
  wageAmount: number;
  wageIncludesWeeklyHoliday?: boolean | null | undefined;
  wageType: WageType;
  weeklyHolidayDay?: Weekday | null | undefined;
  /** Agreed hours per week, 40 at most */
  weeklyHours: number;
  workDays: Array<Weekday>;
  workplaceAddress?: string | null | undefined;
  workplaceExemptType: ExemptType;
  workplaceIndustry: Industry;
  workplaceName: string;
  workplaceRegion: Region;
  workplaceSize: WorkplaceSize;
};

export type WorkplaceSize =
  | 'FROM_5_TO_29'
  | 'OVER_30'
  | 'UNDER_5'
  | 'UNKNOWN';

export type WorkplaceUpdate = {
  _id: string;
  /** Usual free break. Waiting time is not a break */
  breakMinutes?: number | null | undefined;
  contractMonths?: number | null | undefined;
  employerName?: string | null | undefined;
  employerPhone?: string | null | undefined;
  /** Last working day, YYYY-MM-DD */
  endedAt?: string | null | undefined;
  hasContract?: boolean | null | undefined;
  hasDepartureInsurance?: boolean | null | undefined;
  isSimpleLabor?: boolean | null | undefined;
  overtimeClause?: boolean | null | undefined;
  payDay?: number | null | undefined;
  /** 0 = paid in the same month, 1 = in the next month */
  payMonthOffset?: number | null | undefined;
  probationMonths?: number | null | undefined;
  /** First working day, YYYY-MM-DD */
  startedAt?: string | null | undefined;
  wageAllowances?: Array<WageAllowanceInput> | null | undefined;
  /** Won per hour, day or month, depending on wageType */
  wageAmount?: number | null | undefined;
  wageIncludesWeeklyHoliday?: boolean | null | undefined;
  wageType?: WageType | null | undefined;
  weeklyHolidayDay?: Weekday | null | undefined;
  /** Agreed hours per week, 40 at most */
  weeklyHours?: number | null | undefined;
  workDays?: Array<Weekday> | null | undefined;
  workplaceAddress?: string | null | undefined;
  workplaceExemptType?: ExemptType | null | undefined;
  workplaceIndustry?: Industry | null | undefined;
  workplaceName?: string | null | undefined;
  workplaceRegion?: Region | null | undefined;
  workplaceSize?: WorkplaceSize | null | undefined;
  /** workplaceSize applies from this day on. Earlier days keep their size in workplaceSizeHistory */
  workplaceSizeChangedAt?: string | null | undefined;
};

export type UpdateMemberByAdminMutationVariables = Exact<{
  input: MemberUpdateByAdmin;
}>;


export type UpdateMemberByAdminMutation = { updateMemberByAdmin: { _id: string, memberStatus: MemberStatus } };

export type CreateNoticeByAdminMutationVariables = Exact<{
  input: NoticeInput;
}>;


export type CreateNoticeByAdminMutation = { createNoticeByAdmin: { _id: string } };

export type UpdateNoticeByAdminMutationVariables = Exact<{
  input: NoticeUpdate;
}>;


export type UpdateNoticeByAdminMutation = { updateNoticeByAdmin: { _id: string } };

export type RemoveNoticeByAdminMutationVariables = Exact<{
  noticeId: string;
}>;


export type RemoveNoticeByAdminMutation = { removeNoticeByAdmin: { _id: string } };

export type CreateWageRuleByAdminMutationVariables = Exact<{
  input: WageRuleInput;
}>;


export type CreateWageRuleByAdminMutation = { createWageRuleByAdmin: { _id: string } };

export type UpdateWageRuleByAdminMutationVariables = Exact<{
  input: WageRuleUpdate;
}>;


export type UpdateWageRuleByAdminMutation = { updateWageRuleByAdmin: { _id: string } };

export type VerifyAgentProfileByAdminMutationVariables = Exact<{
  input: AgentVerifyInput;
}>;


export type VerifyAgentProfileByAdminMutation = { verifyAgentProfileByAdmin: { _id: string, agentStatus: AgentStatus } };

export type CloseCaseByAdminMutationVariables = Exact<{
  caseId: string;
}>;


export type CloseCaseByAdminMutation = { closeCaseByAdmin: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } };

export type UpdateBoardArticleByAdminMutationVariables = Exact<{
  input: BoardArticleStatusInput;
}>;


export type UpdateBoardArticleByAdminMutation = { updateBoardArticleByAdmin: { _id: string, articleCategory: BoardArticleCategory, articleStatus: BoardArticleStatus, articleLanguage: Language, articleTitle: string, articleLikes: number, articleComments: number, createdAt: string, isMine: boolean, meLiked: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } } };

export type RemoveCommentByAdminMutationVariables = Exact<{
  commentId: string;
}>;


export type RemoveCommentByAdminMutation = { removeCommentByAdmin: { _id: string } };

export type GetAllMembersByAdminQueryVariables = Exact<{
  input: MembersInquiry;
}>;


export type GetAllMembersByAdminQuery = { getAllMembersByAdmin: { list: Array<{ _id: string, memberNick: string, memberType: MemberType, memberStatus: MemberStatus, memberLanguage: Language, createdAt: string }>, metaCounter: Array<{ total: number }> } };

export type GetAllCasesByAdminQueryVariables = Exact<{
  input: AllCasesInquiry;
}>;


export type GetAllCasesByAdminQuery = { getAllCasesByAdmin: { list: Array<{ _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null }>, metaCounter: Array<{ total: number }> } };

export type CaseSummaryFieldsFragment = { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null };

export type GetAllAgentProfilesByAdminQueryVariables = Exact<{
  input: AllAgentsInquiry;
}>;


export type GetAllAgentProfilesByAdminQuery = { getAllAgentProfilesByAdmin: { list: Array<{ agentLicenseNo: string | null, agentStatusReason: string | null, _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number }>, metaCounter: Array<{ total: number }> } };

export type GetAllBoardArticlesByAdminQueryVariables = Exact<{
  input: AllBoardArticlesInquiry;
}>;


export type GetAllBoardArticlesByAdminQuery = { getAllBoardArticlesByAdmin: { list: Array<{ _id: string, articleCategory: BoardArticleCategory, articleStatus: BoardArticleStatus, articleLanguage: Language, articleTitle: string, articleLikes: number, articleComments: number, createdAt: string, isMine: boolean, meLiked: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } }>, metaCounter: Array<{ total: number }> } };

export type GetDashboardStatsByAdminQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDashboardStatsByAdminQuery = { getDashboardStatsByAdmin: { members: number, newMembers: number, waitingAgents: number, openCases: number, activeConsultations: number, articles: number, aiRequests: number } };

export type CreateAgentProfileMutationVariables = Exact<{
  input: AgentProfileInput;
}>;


export type CreateAgentProfileMutation = { createAgentProfile: { _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number } };

export type UpdateAgentProfileMutationVariables = Exact<{
  input: AgentProfileUpdate;
}>;


export type UpdateAgentProfileMutation = { updateAgentProfile: { _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number } };

export type LikeTargetAgentMutationVariables = Exact<{
  agentId: string;
}>;


export type LikeTargetAgentMutation = { likeTargetAgent: { _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number } };

export type LikeTargetCaseMutationVariables = Exact<{
  caseId: string;
}>;


export type LikeTargetCaseMutation = { likeTargetCase: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } };

export type SubmitCaseMutationVariables = Exact<{
  caseId: string;
}>;


export type SubmitCaseMutation = { submitCase: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type WithdrawCaseMutationVariables = Exact<{
  caseId: string;
}>;


export type WithdrawCaseMutation = { withdrawCase: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type RequestConsultationMutationVariables = Exact<{
  input: ConsultationRequestInput;
}>;


export type RequestConsultationMutation = { requestConsultation: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type ProposeConsultationMutationVariables = Exact<{
  input: ConsultationProposalInput;
}>;


export type ProposeConsultationMutation = { proposeConsultation: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type AcceptConsultationMutationVariables = Exact<{
  input: ConsultationAcceptInput;
}>;


export type AcceptConsultationMutation = { acceptConsultation: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type RejectConsultationMutationVariables = Exact<{
  consultationId: string;
}>;


export type RejectConsultationMutation = { rejectConsultation: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type CancelConsultationMutationVariables = Exact<{
  consultationId: string;
}>;


export type CancelConsultationMutation = { cancelConsultation: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type RevokeConsentMutationVariables = Exact<{
  consultationId: string;
}>;


export type RevokeConsentMutation = { revokeConsent: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type FinishConsultationMutationVariables = Exact<{
  consultationId: string;
}>;


export type FinishConsultationMutation = { finishConsultation: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type ReviewPetitionMutationVariables = Exact<{
  input: PetitionReviewInput;
}>;


export type ReviewPetitionMutation = { reviewPetition: { _id: string, caseId: string, calcVersion: number | null, petitionStatus: PetitionStatus, petitionLanguage: Language, petitionStory: string, petitionContentKo: string | null, petitionBackTranslation: string | null, petitionVersion: number, confirmedAt: string | null, updatedAt: string } };

export type CreateMessageMutationVariables = Exact<{
  input: MessageInput;
}>;


export type CreateMessageMutation = { createMessage: { _id: string, senderId: string, messageContent: string, readAt: string | null, createdAt: string, messageTranslations: Array<{ language: Language, text: string }> } };

export type ReadMessagesMutationVariables = Exact<{
  consultationId: string;
}>;


export type ReadMessagesMutation = { readMessages: number };

export type TranslateMessageMutationVariables = Exact<{
  input: MessageTranslateInput;
}>;


export type TranslateMessageMutation = { translateMessage: { _id: string, senderId: string, messageContent: string, readAt: string | null, createdAt: string, messageTranslations: Array<{ language: Language, text: string }> } };

export type GetAgentsQueryVariables = Exact<{
  input: AgentsInquiry;
}>;


export type GetAgentsQuery = { getAgents: { list: Array<{ _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number }>, metaCounter: Array<{ total: number }> } };

export type AgentFieldsFragment = { _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number };

export type GetAgentQueryVariables = Exact<{
  agentId: string;
}>;


export type GetAgentQuery = { getAgent: { _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number } };

export type GetMyAgentProfileQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyAgentProfileQuery = { getMyAgentProfile: { agentLicenseNo: string | null, agentStatusReason: string | null, _id: string, memberId: string, agentStatus: AgentStatus, agentType: AgentType, agentName: string, agentOrganization: string, agentLanguages: Array<Language>, agentRegions: Array<Region>, agentCaseTypes: Array<CaseType>, agentIntro: string, agentLikes: number, meLiked: boolean | null, agentVersion: number } | null };

export type GetOpenCasesQueryVariables = Exact<{
  input: OpenCasesInquiry;
}>;


export type GetOpenCasesQuery = { getOpenCases: { list: Array<{ _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null }>, metaCounter: Array<{ total: number }> } };

export type GetMyConsultationsQueryVariables = Exact<{
  input: ConsultationsInquiry;
}>;


export type GetMyConsultationsQuery = { getMyConsultations: { list: Array<{ _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null }>, metaCounter: Array<{ total: number }> } };

export type ConsultationFieldsFragment = { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null };

export type GetConsultationQueryVariables = Exact<{
  consultationId: string;
}>;


export type GetConsultationQuery = { getConsultation: { _id: string, caseId: string, agentId: string, requestedBy: MemberType, consultationStatus: ConsultationStatus, consentScopes: Array<ConsentScope>, consentGivenAt: string | null, consentRevokedAt: string | null, consultationMessage: string, createdAt: string, workerNick: string | null, agentName: string, agentType: AgentType | null, unreadMessages: number, caseSummary: { _id: string, caseStatus: CaseStatus, caseTypes: Array<CaseType>, caseRegion: Region, caseIndustry: Industry, caseLanguage: Language, caseAmountRange: CaseAmountRange, casePeriodMonths: number, meLiked: boolean | null } | null } };

export type GetMessagesQueryVariables = Exact<{
  input: MessagesInquiry;
}>;


export type GetMessagesQuery = { getMessages: { list: Array<{ _id: string, senderId: string, messageContent: string, readAt: string | null, createdAt: string, messageTranslations: Array<{ language: Language, text: string }> }>, metaCounter: Array<{ total: number }> } };

export type MessageFieldsFragment = { _id: string, senderId: string, messageContent: string, readAt: string | null, createdAt: string, messageTranslations: Array<{ language: Language, text: string }> };

export type CreateBoardArticleMutationVariables = Exact<{
  input: BoardArticleInput;
}>;


export type CreateBoardArticleMutation = { createBoardArticle: { _id: string } };

export type UpdateBoardArticleMutationVariables = Exact<{
  input: BoardArticleUpdate;
}>;


export type UpdateBoardArticleMutation = { updateBoardArticle: { articleContent: string, _id: string, articleCategory: BoardArticleCategory, articleStatus: BoardArticleStatus, articleLanguage: Language, articleTitle: string, articleLikes: number, articleComments: number, createdAt: string, isMine: boolean, meLiked: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } } };

export type RemoveBoardArticleMutationVariables = Exact<{
  articleId: string;
}>;


export type RemoveBoardArticleMutation = { removeBoardArticle: { _id: string } };

export type LikeTargetBoardArticleMutationVariables = Exact<{
  articleId: string;
}>;


export type LikeTargetBoardArticleMutation = { likeTargetBoardArticle: { _id: string, articleCategory: BoardArticleCategory, articleStatus: BoardArticleStatus, articleLanguage: Language, articleTitle: string, articleLikes: number, articleComments: number, createdAt: string, isMine: boolean, meLiked: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } } };

export type CreateCommentMutationVariables = Exact<{
  input: CommentInput;
}>;


export type CreateCommentMutation = { createComment: { _id: string } };

export type UpdateCommentMutationVariables = Exact<{
  input: CommentUpdate;
}>;


export type UpdateCommentMutation = { updateComment: { _id: string, commentContent: string, createdAt: string, isMine: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } } };

export type RemoveCommentMutationVariables = Exact<{
  commentId: string;
}>;


export type RemoveCommentMutation = { removeComment: { _id: string } };

export type GetBoardArticlesQueryVariables = Exact<{
  input: BoardArticlesInquiry;
}>;


export type GetBoardArticlesQuery = { getBoardArticles: { list: Array<{ _id: string, articleCategory: BoardArticleCategory, articleStatus: BoardArticleStatus, articleLanguage: Language, articleTitle: string, articleLikes: number, articleComments: number, createdAt: string, isMine: boolean, meLiked: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } }>, metaCounter: Array<{ total: number }> } };

export type ArticleFieldsFragment = { _id: string, articleCategory: BoardArticleCategory, articleStatus: BoardArticleStatus, articleLanguage: Language, articleTitle: string, articleLikes: number, articleComments: number, createdAt: string, isMine: boolean, meLiked: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } };

export type WriterFieldsFragment = { name: string, memberType: MemberType, agentId: string | null };

export type GetBoardArticleQueryVariables = Exact<{
  articleId: string;
}>;


export type GetBoardArticleQuery = { getBoardArticle: { articleContent: string, _id: string, articleCategory: BoardArticleCategory, articleStatus: BoardArticleStatus, articleLanguage: Language, articleTitle: string, articleLikes: number, articleComments: number, createdAt: string, isMine: boolean, meLiked: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } } };

export type GetCommentsQueryVariables = Exact<{
  input: CommentsInquiry;
}>;


export type GetCommentsQuery = { getComments: { list: Array<{ _id: string, commentContent: string, createdAt: string, isMine: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } }>, metaCounter: Array<{ total: number }> } };

export type CommentFieldsFragment = { _id: string, commentContent: string, createdAt: string, isMine: boolean, writer: { name: string, memberType: MemberType, agentId: string | null } };

export type GetPublicStatsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetPublicStatsQuery = { getPublicStats: { minimum: number, byCaseType: Array<{ key: CaseType, workers: number }>, byRegion: Array<{ key: Region, workers: number }>, byIndustry: Array<{ key: Industry, workers: number }> } };

export type SignupMutationVariables = Exact<{
  input: MemberInput;
}>;


export type SignupMutation = { signup: { _id: string, memberType: MemberType, accessToken: string | null } };

export type LoginMutationVariables = Exact<{
  input: LoginInput;
}>;


export type LoginMutation = { login: { _id: string, memberType: MemberType, accessToken: string | null } };

export type AgreePrivacyConsentMutationVariables = Exact<{
  input: PrivacyConsentInput;
}>;


export type AgreePrivacyConsentMutation = { agreePrivacyConsent: { _id: string, consentType: PrivacyConsentType, consentVersion: string, consentAgreedAt: string, consentWithdrawnAt: string | null } };

export type WithdrawPrivacyConsentMutationVariables = Exact<{
  consentType: PrivacyConsentType;
}>;


export type WithdrawPrivacyConsentMutation = { withdrawPrivacyConsent: { _id: string, consentWithdrawnAt: string | null } };

export type CreateWorkplaceMutationVariables = Exact<{
  input: WorkplaceInput;
}>;


export type CreateWorkplaceMutation = { createWorkplace: { _id: string, workplaceName: string, workplaceAddress: string | null, workplaceRegion: Region, workplaceIndustry: Industry, workplaceSize: WorkplaceSize, workplaceExemptType: ExemptType, employerName: string | null, employerPhone: string | null, wageType: WageType, wageAmount: number, wageIncludesWeeklyHoliday: boolean | null, weeklyHours: number, workDays: Array<Weekday>, weeklyHolidayDay: Weekday | null, payDay: number, payMonthOffset: number | null, breakMinutes: number, hasContract: boolean, contractMonths: number | null, probationMonths: number | null, overtimeClause: boolean | null, isSimpleLabor: boolean | null, hasDepartureInsurance: boolean | null, startedAt: string, endedAt: string | null, wageAllowances: Array<{ name: string, amount: number, isOrdinary: boolean }> } };

export type UpdateWorkplaceMutationVariables = Exact<{
  input: WorkplaceUpdate;
}>;


export type UpdateWorkplaceMutation = { updateWorkplace: { _id: string, workplaceName: string, workplaceAddress: string | null, workplaceRegion: Region, workplaceIndustry: Industry, workplaceSize: WorkplaceSize, workplaceExemptType: ExemptType, employerName: string | null, employerPhone: string | null, wageType: WageType, wageAmount: number, wageIncludesWeeklyHoliday: boolean | null, weeklyHours: number, workDays: Array<Weekday>, weeklyHolidayDay: Weekday | null, payDay: number, payMonthOffset: number | null, breakMinutes: number, hasContract: boolean, contractMonths: number | null, probationMonths: number | null, overtimeClause: boolean | null, isSimpleLabor: boolean | null, hasDepartureInsurance: boolean | null, startedAt: string, endedAt: string | null, wageAllowances: Array<{ name: string, amount: number, isOrdinary: boolean }> } };

export type RemoveWorkplaceMutationVariables = Exact<{
  workplaceId: string;
}>;


export type RemoveWorkplaceMutation = { removeWorkplace: { _id: string } };

export type ClockInMutationVariables = Exact<{
  workplaceId: string;
}>;


export type ClockInMutation = { clockIn: { _id: string, workplaceId: string, workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, workDayType: WorkDayType, workMemo: string | null, workSource: WorkSource, updatedAt: string, workHistory: Array<{ workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, changedAt: string }> } };

export type ClockOutMutationVariables = Exact<{
  workLogId: string;
}>;


export type ClockOutMutation = { clockOut: { _id: string, workplaceId: string, workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, workDayType: WorkDayType, workMemo: string | null, workSource: WorkSource, updatedAt: string, workHistory: Array<{ workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, changedAt: string }> } };

export type UndoClockOutMutationVariables = Exact<{
  workLogId: string;
}>;


export type UndoClockOutMutation = { undoClockOut: { _id: string, workplaceId: string, workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, workDayType: WorkDayType, workMemo: string | null, workSource: WorkSource, updatedAt: string, workHistory: Array<{ workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, changedAt: string }> } };

export type CreateWorkLogMutationVariables = Exact<{
  input: WorkLogInput;
}>;


export type CreateWorkLogMutation = { createWorkLog: { _id: string, workplaceId: string, workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, workDayType: WorkDayType, workMemo: string | null, workSource: WorkSource, updatedAt: string, workHistory: Array<{ workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, changedAt: string }> } };

export type UpdateWorkLogMutationVariables = Exact<{
  input: WorkLogUpdate;
}>;


export type UpdateWorkLogMutation = { updateWorkLog: { _id: string, workplaceId: string, workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, workDayType: WorkDayType, workMemo: string | null, workSource: WorkSource, updatedAt: string, workHistory: Array<{ workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, changedAt: string }> } };

export type RemoveWorkLogMutationVariables = Exact<{
  workLogId: string;
}>;


export type RemoveWorkLogMutation = { removeWorkLog: { _id: string } };

export type UploadEvidenceMutationVariables = Exact<{
  file: File;
  input: EvidenceInput;
}>;


export type UploadEvidenceMutation = { evidenceUploader: { _id: string, workplaceId: string, caseId: string | null, evidenceType: EvidenceType, evidenceTitle: string, evidenceDate: string | null, evidenceMime: string, evidenceSize: number, createdAt: string, aiStatus: AiStatus, aiData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null, confirmedData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null } };

export type ExtractEvidenceMutationVariables = Exact<{
  evidenceId: string;
}>;


export type ExtractEvidenceMutation = { extractEvidence: { _id: string, workplaceId: string, caseId: string | null, evidenceType: EvidenceType, evidenceTitle: string, evidenceDate: string | null, evidenceMime: string, evidenceSize: number, createdAt: string, aiStatus: AiStatus, aiData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null, confirmedData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null } };

export type ConfirmEvidenceDataMutationVariables = Exact<{
  input: EvidenceDataConfirmInput;
}>;


export type ConfirmEvidenceDataMutation = { confirmEvidenceData: { _id: string, workplaceId: string, caseId: string | null, evidenceType: EvidenceType, evidenceTitle: string, evidenceDate: string | null, evidenceMime: string, evidenceSize: number, createdAt: string, aiStatus: AiStatus, aiData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null, confirmedData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null } };

export type RemoveEvidenceMutationVariables = Exact<{
  evidenceId: string;
}>;


export type RemoveEvidenceMutation = { removeEvidence: { _id: string } };

export type CreateCaseMutationVariables = Exact<{
  input: CaseInput;
}>;


export type CreateCaseMutation = { createCase: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type UpdateCaseMutationVariables = Exact<{
  input: CaseUpdate;
}>;


export type UpdateCaseMutation = { updateCase: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type RemoveCaseMutationVariables = Exact<{
  caseId: string;
}>;


export type RemoveCaseMutation = { removeCase: { _id: string } };

export type CloseCaseMutationVariables = Exact<{
  caseId: string;
}>;


export type CloseCaseMutation = { closeCase: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type MarkCaseFiledMutationVariables = Exact<{
  input: CaseFiledInput;
}>;


export type MarkCaseFiledMutation = { markCaseFiled: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type ResolveCaseMutationVariables = Exact<{
  input: CaseResolveInput;
}>;


export type ResolveCaseMutation = { resolveCase: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type CalculateWageMutationVariables = Exact<{
  caseId: string;
}>;


export type CalculateWageMutation = { calculateWage: { _id: string, caseId: string, calcVersion: number, calcAsOf: string, calcEngineVersion: string, createdAt: string, calcScenarios: Array<{ assumedSize: WorkplaceSize | null, assumptions: Array<string>, warnings: Array<{ code: string, dates: Array<string> }>, items: Array<{ type: string, month: string, amount: number, alternativeAmount: number | null, hourlyRate: number | null, minutes: number | null, multiplier: number | null, needsReview: boolean, sources: Array<{ title: string, url: string }> }>, months: Array<{ month: string, dueAmount: number, paidAmount: number | null, difference: number | null, dueAt: string, expireAt: string, isExpired: boolean, estimatedInterest: number }>, severance: { dueAmount: number, paidAmount: number | null, difference: number | null, dueAt: string, expireAt: string, isExpired: boolean } | null, totals: { due: number, paid: number, difference: number, needsReview: number, estimatedInterest: number } }> } };

export type CreatePetitionMutationVariables = Exact<{
  input: PetitionInput;
}>;


export type CreatePetitionMutation = { createPetition: { _id: string, caseId: string, calcVersion: number | null, petitionStatus: PetitionStatus, petitionLanguage: Language, petitionStory: string, petitionContentKo: string | null, petitionBackTranslation: string | null, petitionVersion: number, confirmedAt: string | null, updatedAt: string } };

export type UpdatePetitionMutationVariables = Exact<{
  input: PetitionUpdate;
}>;


export type UpdatePetitionMutation = { updatePetition: { _id: string, caseId: string, calcVersion: number | null, petitionStatus: PetitionStatus, petitionLanguage: Language, petitionStory: string, petitionContentKo: string | null, petitionBackTranslation: string | null, petitionVersion: number, confirmedAt: string | null, updatedAt: string } };

export type TranslatePetitionMutationVariables = Exact<{
  petitionId: string;
}>;


export type TranslatePetitionMutation = { translatePetition: { _id: string, caseId: string, calcVersion: number | null, petitionStatus: PetitionStatus, petitionLanguage: Language, petitionStory: string, petitionContentKo: string | null, petitionBackTranslation: string | null, petitionVersion: number, confirmedAt: string | null, updatedAt: string } };

export type ConfirmPetitionMutationVariables = Exact<{
  input: PetitionConfirmInput;
}>;


export type ConfirmPetitionMutation = { confirmPetition: { _id: string, caseId: string, calcVersion: number | null, petitionStatus: PetitionStatus, petitionLanguage: Language, petitionStory: string, petitionContentKo: string | null, petitionBackTranslation: string | null, petitionVersion: number, confirmedAt: string | null, updatedAt: string } };

export type ReadNotificationMutationVariables = Exact<{
  notificationId: string;
}>;


export type ReadNotificationMutation = { readNotification: { _id: string, notificationStatus: NotificationStatus } };

export type ReadAllNotificationsMutationVariables = Exact<{ [key: string]: never; }>;


export type ReadAllNotificationsMutation = { readAllNotifications: number };

export type GetMyProfileQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyProfileQuery = { getMyProfile: { _id: string, memberNick: string, memberPhone: string | null, memberType: MemberType, memberLanguage: Language } };

export type GetMyPrivacyConsentsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyPrivacyConsentsQuery = { getMyPrivacyConsents: Array<{ _id: string, consentType: PrivacyConsentType, consentVersion: string, consentAgreedAt: string, consentWithdrawnAt: string | null }> };

export type GetUnreadNotificationCountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetUnreadNotificationCountQuery = { getUnreadNotificationCount: number };

export type GetNotificationsQueryVariables = Exact<{
  input: NotificationsInquiry;
}>;


export type GetNotificationsQuery = { getNotifications: { list: Array<{ _id: string, notificationType: NotificationType, notificationStatus: NotificationStatus, notificationGroup: NotificationGroup, notificationRefId: string, notificationDate: string | null, createdAt: string }>, metaCounter: Array<{ total: number }> } };

export type GetMyWorkplacesQueryVariables = Exact<{
  input: OrdinaryInquiry;
}>;


export type GetMyWorkplacesQuery = { getMyWorkplaces: { list: Array<{ _id: string, workplaceName: string, workplaceAddress: string | null, workplaceRegion: Region, workplaceIndustry: Industry, workplaceSize: WorkplaceSize, workplaceExemptType: ExemptType, employerName: string | null, employerPhone: string | null, wageType: WageType, wageAmount: number, wageIncludesWeeklyHoliday: boolean | null, weeklyHours: number, workDays: Array<Weekday>, weeklyHolidayDay: Weekday | null, payDay: number, payMonthOffset: number | null, breakMinutes: number, hasContract: boolean, contractMonths: number | null, probationMonths: number | null, overtimeClause: boolean | null, isSimpleLabor: boolean | null, hasDepartureInsurance: boolean | null, startedAt: string, endedAt: string | null, wageAllowances: Array<{ name: string, amount: number, isOrdinary: boolean }> }>, metaCounter: Array<{ total: number }> } };

export type WorkplaceFieldsFragment = { _id: string, workplaceName: string, workplaceAddress: string | null, workplaceRegion: Region, workplaceIndustry: Industry, workplaceSize: WorkplaceSize, workplaceExemptType: ExemptType, employerName: string | null, employerPhone: string | null, wageType: WageType, wageAmount: number, wageIncludesWeeklyHoliday: boolean | null, weeklyHours: number, workDays: Array<Weekday>, weeklyHolidayDay: Weekday | null, payDay: number, payMonthOffset: number | null, breakMinutes: number, hasContract: boolean, contractMonths: number | null, probationMonths: number | null, overtimeClause: boolean | null, isSimpleLabor: boolean | null, hasDepartureInsurance: boolean | null, startedAt: string, endedAt: string | null, wageAllowances: Array<{ name: string, amount: number, isOrdinary: boolean }> };

export type GetWorkLogsQueryVariables = Exact<{
  input: WorkLogsInquiry;
}>;


export type GetWorkLogsQuery = { getWorkLogs: { list: Array<{ _id: string, workplaceId: string, workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, workDayType: WorkDayType, workMemo: string | null, workSource: WorkSource, updatedAt: string, workHistory: Array<{ workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, changedAt: string }> }>, metaCounter: Array<{ total: number }> } };

export type WorkLogFieldsFragment = { _id: string, workplaceId: string, workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, workDayType: WorkDayType, workMemo: string | null, workSource: WorkSource, updatedAt: string, workHistory: Array<{ workDate: string, workStatus: WorkStatus, workStartAt: string | null, workEndAt: string | null, workBreakMinutes: number, changedAt: string }> };

export type GetWorkLogSummaryQueryVariables = Exact<{
  input: WorkLogSummaryInput;
}>;


export type GetWorkLogSummaryQuery = { getWorkLogSummary: { month: string, workedMinutes: number, regularMinutes: number, overtimeMinutes: number, holidayMinutes: number, nightMinutes: number, workedDays: number, absentDays: number, paidLeaveDays: number, employerClosedDays: number, openShifts: number, needsWorkplaceSize: boolean, days: Array<{ date: string, regularMinutes: number, overtimeMinutes: number, holidayMinutes: number, nightMinutes: number }> } };

export type GetEvidencesQueryVariables = Exact<{
  input: EvidencesInquiry;
}>;


export type GetEvidencesQuery = { getEvidences: { list: Array<{ _id: string, workplaceId: string, caseId: string | null, evidenceType: EvidenceType, evidenceTitle: string, evidenceDate: string | null, evidenceMime: string, evidenceSize: number, createdAt: string, aiStatus: AiStatus, aiData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null, confirmedData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null }>, metaCounter: Array<{ total: number }> } };

export type EvidenceFieldsFragment = { _id: string, workplaceId: string, caseId: string | null, evidenceType: EvidenceType, evidenceTitle: string, evidenceDate: string | null, evidenceMime: string, evidenceSize: number, createdAt: string, aiStatus: AiStatus, aiData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null, confirmedData: { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null } | null };

export type EvidenceValuesFragment = { month: string | null, grossAmount: number | null, netAmount: number | null, wageType: WageType | null, wageAmount: number | null, weeklyHours: number | null, breakMinutes: number | null, payDay: number | null, startedAt: string | null };

export type GetEvidenceUrlQueryVariables = Exact<{
  evidenceId: string;
}>;


export type GetEvidenceUrlQuery = { getEvidenceUrl: { url: string, expiresAt: string } };

export type GetMyCasesQueryVariables = Exact<{
  input: MyCasesInquiry;
}>;


export type GetMyCasesQuery = { getMyCases: { list: Array<{ _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> }>, metaCounter: Array<{ total: number }> } };

export type CaseFieldsFragment = { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> };

export type GetCaseQueryVariables = Exact<{
  caseId: string;
}>;


export type GetCaseQuery = { getCase: { _id: string, workplaceId: string, caseTypes: Array<CaseType>, caseStatus: CaseStatus, caseLanguage: Language, casePeriodStart: string, casePeriodEnd: string, caseReportedAmount: number, caseSeverancePaid: number | null, caseDesc: string | null, caseCalcAmount: number | null, caseCalcVersion: number, caseExpireAt: string | null, caseSettledAmount: number | null, filedAt: string | null, resolvedAt: string | null, createdAt: string, updatedAt: string, casePayments: Array<{ month: string, amount: number }> } };

export type GetCaseEventsQueryVariables = Exact<{
  input: CaseEventsInquiry;
}>;


export type GetCaseEventsQuery = { getCaseEvents: { list: Array<{ _id: string, actorId: string | null, eventType: CaseEventType, fromStatus: CaseStatus | null, toStatus: CaseStatus | null, createdAt: string }>, metaCounter: Array<{ total: number }> } };

export type GetWageCalculationsQueryVariables = Exact<{
  caseId: string;
}>;


export type GetWageCalculationsQuery = { getWageCalculations: Array<{ _id: string, caseId: string, calcVersion: number, calcAsOf: string, calcEngineVersion: string, createdAt: string, calcScenarios: Array<{ assumedSize: WorkplaceSize | null, assumptions: Array<string>, warnings: Array<{ code: string, dates: Array<string> }>, items: Array<{ type: string, month: string, amount: number, alternativeAmount: number | null, hourlyRate: number | null, minutes: number | null, multiplier: number | null, needsReview: boolean, sources: Array<{ title: string, url: string }> }>, months: Array<{ month: string, dueAmount: number, paidAmount: number | null, difference: number | null, dueAt: string, expireAt: string, isExpired: boolean, estimatedInterest: number }>, severance: { dueAmount: number, paidAmount: number | null, difference: number | null, dueAt: string, expireAt: string, isExpired: boolean } | null, totals: { due: number, paid: number, difference: number, needsReview: number, estimatedInterest: number } }> }> };

export type WageCalculationFieldsFragment = { _id: string, caseId: string, calcVersion: number, calcAsOf: string, calcEngineVersion: string, createdAt: string, calcScenarios: Array<{ assumedSize: WorkplaceSize | null, assumptions: Array<string>, warnings: Array<{ code: string, dates: Array<string> }>, items: Array<{ type: string, month: string, amount: number, alternativeAmount: number | null, hourlyRate: number | null, minutes: number | null, multiplier: number | null, needsReview: boolean, sources: Array<{ title: string, url: string }> }>, months: Array<{ month: string, dueAmount: number, paidAmount: number | null, difference: number | null, dueAt: string, expireAt: string, isExpired: boolean, estimatedInterest: number }>, severance: { dueAmount: number, paidAmount: number | null, difference: number | null, dueAt: string, expireAt: string, isExpired: boolean } | null, totals: { due: number, paid: number, difference: number, needsReview: number, estimatedInterest: number } }> };

export type GetPetitionsQueryVariables = Exact<{
  caseId: string;
}>;


export type GetPetitionsQuery = { getPetitions: Array<{ _id: string, caseId: string, calcVersion: number | null, petitionStatus: PetitionStatus, petitionLanguage: Language, petitionStory: string, petitionContentKo: string | null, petitionBackTranslation: string | null, petitionVersion: number, confirmedAt: string | null, updatedAt: string }> };

export type PetitionFieldsFragment = { _id: string, caseId: string, calcVersion: number | null, petitionStatus: PetitionStatus, petitionLanguage: Language, petitionStory: string, petitionContentKo: string | null, petitionBackTranslation: string | null, petitionVersion: number, confirmedAt: string | null, updatedAt: string };

export type GetPetitionPdfQueryVariables = Exact<{
  petitionId: string;
}>;


export type GetPetitionPdfQuery = { getPetitionPdf: { url: string, expiresAt: string } };

export type GetWageRulesQueryVariables = Exact<{ [key: string]: never; }>;


export type GetWageRulesQuery = { getWageRules: Array<{ _id: string, effectiveFrom: string, effectiveTo: string | null, minHourlyWage: number, overtimeRate: number, nightRate: number, holidayRate: number, holidayOver8Rate: number, probationMinRate: number, lateInterestRate: number, limitationYears: number, ruleSourceUrls: Array<string>, ruleCheckedAt: string, ruleUsedAt: string | null }> };

export type GetNoticesQueryVariables = Exact<{
  input: NoticesInquiry;
}>;


export type GetNoticesQuery = { getNotices: { list: Array<{ _id: string, noticeCategory: NoticeCategory, noticeStatus: NoticeStatus, noticeLanguage: Language, noticeTitle: string, noticeContent: string, createdAt: string }>, metaCounter: Array<{ total: number }> } };

export const AgentFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<AgentFieldsFragment, unknown>;
export const CaseSummaryFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}}]} as unknown as DocumentNode<CaseSummaryFieldsFragment, unknown>;
export const ConsultationFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}}]} as unknown as DocumentNode<ConsultationFieldsFragment, unknown>;
export const MessageFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MessageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationMessage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"messageContent"}},{"kind":"Field","name":{"kind":"Name","value":"messageTranslations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"text"}}]}},{"kind":"Field","name":{"kind":"Name","value":"readAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]} as unknown as DocumentNode<MessageFieldsFragment, unknown>;
export const WriterFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}}]} as unknown as DocumentNode<WriterFieldsFragment, unknown>;
export const ArticleFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ArticleFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticle"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"articleCategory"}},{"kind":"Field","name":{"kind":"Name","value":"articleStatus"}},{"kind":"Field","name":{"kind":"Name","value":"articleLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"articleTitle"}},{"kind":"Field","name":{"kind":"Name","value":"articleLikes"}},{"kind":"Field","name":{"kind":"Name","value":"articleComments"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}}]} as unknown as DocumentNode<ArticleFieldsFragment, unknown>;
export const CommentFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CommentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Comment"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"commentContent"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}}]} as unknown as DocumentNode<CommentFieldsFragment, unknown>;
export const WorkplaceFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkplaceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Workplace"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceName"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceAddress"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceRegion"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceSize"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceExemptType"}},{"kind":"Field","name":{"kind":"Name","value":"employerName"}},{"kind":"Field","name":{"kind":"Name","value":"employerPhone"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageAllowances"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"isOrdinary"}}]}},{"kind":"Field","name":{"kind":"Name","value":"wageIncludesWeeklyHoliday"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"workDays"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHolidayDay"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"payMonthOffset"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"hasContract"}},{"kind":"Field","name":{"kind":"Name","value":"contractMonths"}},{"kind":"Field","name":{"kind":"Name","value":"probationMonths"}},{"kind":"Field","name":{"kind":"Name","value":"overtimeClause"}},{"kind":"Field","name":{"kind":"Name","value":"isSimpleLabor"}},{"kind":"Field","name":{"kind":"Name","value":"hasDepartureInsurance"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}},{"kind":"Field","name":{"kind":"Name","value":"endedAt"}}]}}]} as unknown as DocumentNode<WorkplaceFieldsFragment, unknown>;
export const WorkLogFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkLogFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLog"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workDayType"}},{"kind":"Field","name":{"kind":"Name","value":"workMemo"}},{"kind":"Field","name":{"kind":"Name","value":"workSource"}},{"kind":"Field","name":{"kind":"Name","value":"workHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"changedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<WorkLogFieldsFragment, unknown>;
export const EvidenceValuesFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceValues"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceData"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"grossAmount"}},{"kind":"Field","name":{"kind":"Name","value":"netAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}}]}}]} as unknown as DocumentNode<EvidenceValuesFragment, unknown>;
export const EvidenceFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Evidence"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceType"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceTitle"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceDate"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceMime"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceSize"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"aiStatus"}},{"kind":"Field","name":{"kind":"Name","value":"aiData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmedData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceValues"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceData"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"grossAmount"}},{"kind":"Field","name":{"kind":"Name","value":"netAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}}]}}]} as unknown as DocumentNode<EvidenceFieldsFragment, unknown>;
export const CaseFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<CaseFieldsFragment, unknown>;
export const WageCalculationFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WageCalculationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WageCalculation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"calcAsOf"}},{"kind":"Field","name":{"kind":"Name","value":"calcEngineVersion"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"calcScenarios"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assumedSize"}},{"kind":"Field","name":{"kind":"Name","value":"assumptions"}},{"kind":"Field","name":{"kind":"Name","value":"warnings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"dates"}}]}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"alternativeAmount"}},{"kind":"Field","name":{"kind":"Name","value":"hourlyRate"}},{"kind":"Field","name":{"kind":"Name","value":"minutes"}},{"kind":"Field","name":{"kind":"Name","value":"multiplier"}},{"kind":"Field","name":{"kind":"Name","value":"needsReview"}},{"kind":"Field","name":{"kind":"Name","value":"sources"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"months"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"dueAmount"}},{"kind":"Field","name":{"kind":"Name","value":"paidAmount"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"dueAt"}},{"kind":"Field","name":{"kind":"Name","value":"expireAt"}},{"kind":"Field","name":{"kind":"Name","value":"isExpired"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedInterest"}}]}},{"kind":"Field","name":{"kind":"Name","value":"severance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dueAmount"}},{"kind":"Field","name":{"kind":"Name","value":"paidAmount"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"dueAt"}},{"kind":"Field","name":{"kind":"Name","value":"expireAt"}},{"kind":"Field","name":{"kind":"Name","value":"isExpired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"totals"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"due"}},{"kind":"Field","name":{"kind":"Name","value":"paid"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"needsReview"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedInterest"}}]}}]}}]}}]} as unknown as DocumentNode<WageCalculationFieldsFragment, unknown>;
export const PetitionFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PetitionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Petition"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"petitionLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStory"}},{"kind":"Field","name":{"kind":"Name","value":"petitionContentKo"}},{"kind":"Field","name":{"kind":"Name","value":"petitionBackTranslation"}},{"kind":"Field","name":{"kind":"Name","value":"petitionVersion"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<PetitionFieldsFragment, unknown>;
export const UpdateMemberByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateMemberByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MemberUpdateByAdmin"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateMemberByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberStatus"}}]}}]}}]} as unknown as DocumentNode<UpdateMemberByAdminMutation, UpdateMemberByAdminMutationVariables>;
export const CreateNoticeByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateNoticeByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NoticeInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createNoticeByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<CreateNoticeByAdminMutation, CreateNoticeByAdminMutationVariables>;
export const UpdateNoticeByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateNoticeByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NoticeUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateNoticeByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<UpdateNoticeByAdminMutation, UpdateNoticeByAdminMutationVariables>;
export const RemoveNoticeByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveNoticeByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"noticeId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeNoticeByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"noticeId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"noticeId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveNoticeByAdminMutation, RemoveNoticeByAdminMutationVariables>;
export const CreateWageRuleByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateWageRuleByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WageRuleInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createWageRuleByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<CreateWageRuleByAdminMutation, CreateWageRuleByAdminMutationVariables>;
export const UpdateWageRuleByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateWageRuleByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WageRuleUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateWageRuleByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<UpdateWageRuleByAdminMutation, UpdateWageRuleByAdminMutationVariables>;
export const VerifyAgentProfileByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"VerifyAgentProfileByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AgentVerifyInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyAgentProfileByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}}]}}]}}]} as unknown as DocumentNode<VerifyAgentProfileByAdminMutation, VerifyAgentProfileByAdminMutationVariables>;
export const CloseCaseByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CloseCaseByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"closeCaseByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}}]} as unknown as DocumentNode<CloseCaseByAdminMutation, CloseCaseByAdminMutationVariables>;
export const UpdateBoardArticleByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateBoardArticleByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticleStatusInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateBoardArticleByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ArticleFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ArticleFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticle"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"articleCategory"}},{"kind":"Field","name":{"kind":"Name","value":"articleStatus"}},{"kind":"Field","name":{"kind":"Name","value":"articleLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"articleTitle"}},{"kind":"Field","name":{"kind":"Name","value":"articleLikes"}},{"kind":"Field","name":{"kind":"Name","value":"articleComments"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<UpdateBoardArticleByAdminMutation, UpdateBoardArticleByAdminMutationVariables>;
export const RemoveCommentByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveCommentByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"commentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeCommentByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"commentId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"commentId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveCommentByAdminMutation, RemoveCommentByAdminMutationVariables>;
export const GetAllMembersByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAllMembersByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MembersInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAllMembersByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberNick"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"memberStatus"}},{"kind":"Field","name":{"kind":"Name","value":"memberLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}}]} as unknown as DocumentNode<GetAllMembersByAdminQuery, GetAllMembersByAdminQueryVariables>;
export const GetAllCasesByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAllCasesByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AllCasesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAllCasesByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}}]} as unknown as DocumentNode<GetAllCasesByAdminQuery, GetAllCasesByAdminQueryVariables>;
export const GetAllAgentProfilesByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAllAgentProfilesByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AllAgentsInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAllAgentProfilesByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AgentFields"}},{"kind":"Field","name":{"kind":"Name","value":"agentLicenseNo"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatusReason"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<GetAllAgentProfilesByAdminQuery, GetAllAgentProfilesByAdminQueryVariables>;
export const GetAllBoardArticlesByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAllBoardArticlesByAdmin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AllBoardArticlesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAllBoardArticlesByAdmin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ArticleFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ArticleFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticle"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"articleCategory"}},{"kind":"Field","name":{"kind":"Name","value":"articleStatus"}},{"kind":"Field","name":{"kind":"Name","value":"articleLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"articleTitle"}},{"kind":"Field","name":{"kind":"Name","value":"articleLikes"}},{"kind":"Field","name":{"kind":"Name","value":"articleComments"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<GetAllBoardArticlesByAdminQuery, GetAllBoardArticlesByAdminQueryVariables>;
export const GetDashboardStatsByAdminDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetDashboardStatsByAdmin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getDashboardStatsByAdmin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"members"}},{"kind":"Field","name":{"kind":"Name","value":"newMembers"}},{"kind":"Field","name":{"kind":"Name","value":"waitingAgents"}},{"kind":"Field","name":{"kind":"Name","value":"openCases"}},{"kind":"Field","name":{"kind":"Name","value":"activeConsultations"}},{"kind":"Field","name":{"kind":"Name","value":"articles"}},{"kind":"Field","name":{"kind":"Name","value":"aiRequests"}}]}}]}}]} as unknown as DocumentNode<GetDashboardStatsByAdminQuery, GetDashboardStatsByAdminQueryVariables>;
export const CreateAgentProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateAgentProfile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfileInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createAgentProfile"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AgentFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<CreateAgentProfileMutation, CreateAgentProfileMutationVariables>;
export const UpdateAgentProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateAgentProfile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfileUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateAgentProfile"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AgentFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<UpdateAgentProfileMutation, UpdateAgentProfileMutationVariables>;
export const LikeTargetAgentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"LikeTargetAgent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"agentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"likeTargetAgent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"agentId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"agentId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AgentFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<LikeTargetAgentMutation, LikeTargetAgentMutationVariables>;
export const LikeTargetCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"LikeTargetCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"likeTargetCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}}]} as unknown as DocumentNode<LikeTargetCaseMutation, LikeTargetCaseMutationVariables>;
export const SubmitCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SubmitCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"submitCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<SubmitCaseMutation, SubmitCaseMutationVariables>;
export const WithdrawCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<WithdrawCaseMutation, WithdrawCaseMutationVariables>;
export const RequestConsultationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RequestConsultation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationRequestInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"requestConsultation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<RequestConsultationMutation, RequestConsultationMutationVariables>;
export const ProposeConsultationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ProposeConsultation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationProposalInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"proposeConsultation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<ProposeConsultationMutation, ProposeConsultationMutationVariables>;
export const AcceptConsultationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AcceptConsultation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationAcceptInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptConsultation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<AcceptConsultationMutation, AcceptConsultationMutationVariables>;
export const RejectConsultationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RejectConsultation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rejectConsultation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"consultationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<RejectConsultationMutation, RejectConsultationMutationVariables>;
export const CancelConsultationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CancelConsultation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cancelConsultation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"consultationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<CancelConsultationMutation, CancelConsultationMutationVariables>;
export const RevokeConsentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RevokeConsent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"revokeConsent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"consultationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<RevokeConsentMutation, RevokeConsentMutationVariables>;
export const FinishConsultationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"FinishConsultation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"finishConsultation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"consultationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<FinishConsultationMutation, FinishConsultationMutationVariables>;
export const ReviewPetitionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ReviewPetition"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PetitionReviewInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reviewPetition"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PetitionFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PetitionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Petition"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"petitionLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStory"}},{"kind":"Field","name":{"kind":"Name","value":"petitionContentKo"}},{"kind":"Field","name":{"kind":"Name","value":"petitionBackTranslation"}},{"kind":"Field","name":{"kind":"Name","value":"petitionVersion"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<ReviewPetitionMutation, ReviewPetitionMutationVariables>;
export const CreateMessageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateMessage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MessageInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createMessage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MessageFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MessageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationMessage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"messageContent"}},{"kind":"Field","name":{"kind":"Name","value":"messageTranslations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"text"}}]}},{"kind":"Field","name":{"kind":"Name","value":"readAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]} as unknown as DocumentNode<CreateMessageMutation, CreateMessageMutationVariables>;
export const ReadMessagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ReadMessages"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"readMessages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"consultationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}}}]}]}}]} as unknown as DocumentNode<ReadMessagesMutation, ReadMessagesMutationVariables>;
export const TranslateMessageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"TranslateMessage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MessageTranslateInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translateMessage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MessageFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MessageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationMessage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"messageContent"}},{"kind":"Field","name":{"kind":"Name","value":"messageTranslations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"text"}}]}},{"kind":"Field","name":{"kind":"Name","value":"readAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]} as unknown as DocumentNode<TranslateMessageMutation, TranslateMessageMutationVariables>;
export const GetAgentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAgents"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AgentsInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAgents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AgentFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<GetAgentsQuery, GetAgentsQueryVariables>;
export const GetAgentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAgent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"agentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAgent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"agentId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"agentId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AgentFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<GetAgentQuery, GetAgentQueryVariables>;
export const GetMyAgentProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyAgentProfile"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMyAgentProfile"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"AgentFields"}},{"kind":"Field","name":{"kind":"Name","value":"agentLicenseNo"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatusReason"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"AgentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"AgentProfile"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberId"}},{"kind":"Field","name":{"kind":"Name","value":"agentStatus"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentOrganization"}},{"kind":"Field","name":{"kind":"Name","value":"agentLanguages"}},{"kind":"Field","name":{"kind":"Name","value":"agentRegions"}},{"kind":"Field","name":{"kind":"Name","value":"agentCaseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"agentIntro"}},{"kind":"Field","name":{"kind":"Name","value":"agentLikes"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"agentVersion"}}]}}]} as unknown as DocumentNode<GetMyAgentProfileQuery, GetMyAgentProfileQueryVariables>;
export const GetOpenCasesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetOpenCases"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OpenCasesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getOpenCases"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}}]} as unknown as DocumentNode<GetOpenCasesQuery, GetOpenCasesQueryVariables>;
export const GetMyConsultationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyConsultations"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationsInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMyConsultations"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<GetMyConsultationsQuery, GetMyConsultationsQueryVariables>;
export const GetConsultationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetConsultation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getConsultation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"consultationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"consultationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ConsultationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseSummaryFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"CaseSummary"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseRegion"}},{"kind":"Field","name":{"kind":"Name","value":"caseIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"caseAmountRange"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodMonths"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ConsultationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Consultation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}},{"kind":"Field","name":{"kind":"Name","value":"requestedBy"}},{"kind":"Field","name":{"kind":"Name","value":"consultationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"consentScopes"}},{"kind":"Field","name":{"kind":"Name","value":"consentGivenAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentRevokedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consultationMessage"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"workerNick"}},{"kind":"Field","name":{"kind":"Name","value":"agentName"}},{"kind":"Field","name":{"kind":"Name","value":"agentType"}},{"kind":"Field","name":{"kind":"Name","value":"unreadMessages"}},{"kind":"Field","name":{"kind":"Name","value":"caseSummary"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseSummaryFields"}}]}}]}}]} as unknown as DocumentNode<GetConsultationQuery, GetConsultationQueryVariables>;
export const GetMessagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMessages"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MessagesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMessages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"MessageFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"MessageFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ConsultationMessage"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"messageContent"}},{"kind":"Field","name":{"kind":"Name","value":"messageTranslations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"text"}}]}},{"kind":"Field","name":{"kind":"Name","value":"readAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]} as unknown as DocumentNode<GetMessagesQuery, GetMessagesQueryVariables>;
export const CreateBoardArticleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateBoardArticle"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticleInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createBoardArticle"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<CreateBoardArticleMutation, CreateBoardArticleMutationVariables>;
export const UpdateBoardArticleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateBoardArticle"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticleUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateBoardArticle"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ArticleFields"}},{"kind":"Field","name":{"kind":"Name","value":"articleContent"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ArticleFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticle"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"articleCategory"}},{"kind":"Field","name":{"kind":"Name","value":"articleStatus"}},{"kind":"Field","name":{"kind":"Name","value":"articleLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"articleTitle"}},{"kind":"Field","name":{"kind":"Name","value":"articleLikes"}},{"kind":"Field","name":{"kind":"Name","value":"articleComments"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<UpdateBoardArticleMutation, UpdateBoardArticleMutationVariables>;
export const RemoveBoardArticleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveBoardArticle"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"articleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeBoardArticle"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"articleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"articleId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveBoardArticleMutation, RemoveBoardArticleMutationVariables>;
export const LikeTargetBoardArticleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"LikeTargetBoardArticle"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"articleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"likeTargetBoardArticle"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"articleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"articleId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ArticleFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ArticleFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticle"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"articleCategory"}},{"kind":"Field","name":{"kind":"Name","value":"articleStatus"}},{"kind":"Field","name":{"kind":"Name","value":"articleLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"articleTitle"}},{"kind":"Field","name":{"kind":"Name","value":"articleLikes"}},{"kind":"Field","name":{"kind":"Name","value":"articleComments"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<LikeTargetBoardArticleMutation, LikeTargetBoardArticleMutationVariables>;
export const CreateCommentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateComment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CommentInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createComment"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<CreateCommentMutation, CreateCommentMutationVariables>;
export const UpdateCommentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateComment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CommentUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateComment"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CommentFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CommentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Comment"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"commentContent"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<UpdateCommentMutation, UpdateCommentMutationVariables>;
export const RemoveCommentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveComment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"commentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeComment"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"commentId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"commentId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveCommentMutation, RemoveCommentMutationVariables>;
export const GetBoardArticlesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBoardArticles"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticlesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getBoardArticles"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ArticleFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ArticleFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticle"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"articleCategory"}},{"kind":"Field","name":{"kind":"Name","value":"articleStatus"}},{"kind":"Field","name":{"kind":"Name","value":"articleLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"articleTitle"}},{"kind":"Field","name":{"kind":"Name","value":"articleLikes"}},{"kind":"Field","name":{"kind":"Name","value":"articleComments"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<GetBoardArticlesQuery, GetBoardArticlesQueryVariables>;
export const GetBoardArticleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBoardArticle"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"articleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getBoardArticle"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"articleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"articleId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ArticleFields"}},{"kind":"Field","name":{"kind":"Name","value":"articleContent"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ArticleFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BoardArticle"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"articleCategory"}},{"kind":"Field","name":{"kind":"Name","value":"articleStatus"}},{"kind":"Field","name":{"kind":"Name","value":"articleLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"articleTitle"}},{"kind":"Field","name":{"kind":"Name","value":"articleLikes"}},{"kind":"Field","name":{"kind":"Name","value":"articleComments"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"meLiked"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<GetBoardArticleQuery, GetBoardArticleQueryVariables>;
export const GetCommentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetComments"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CommentsInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getComments"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CommentFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WriterFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Writer"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"agentId"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CommentFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Comment"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"commentContent"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"isMine"}},{"kind":"Field","name":{"kind":"Name","value":"writer"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WriterFields"}}]}}]}}]} as unknown as DocumentNode<GetCommentsQuery, GetCommentsQueryVariables>;
export const GetPublicStatsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetPublicStats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicStats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"minimum"}},{"kind":"Field","name":{"kind":"Name","value":"byCaseType"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"workers"}}]}},{"kind":"Field","name":{"kind":"Name","value":"byRegion"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"workers"}}]}},{"kind":"Field","name":{"kind":"Name","value":"byIndustry"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"workers"}}]}}]}}]}}]} as unknown as DocumentNode<GetPublicStatsQuery, GetPublicStatsQueryVariables>;
export const SignupDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Signup"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MemberInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"signup"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"accessToken"}}]}}]}}]} as unknown as DocumentNode<SignupMutation, SignupMutationVariables>;
export const LoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Login"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"LoginInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"accessToken"}}]}}]}}]} as unknown as DocumentNode<LoginMutation, LoginMutationVariables>;
export const AgreePrivacyConsentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AgreePrivacyConsent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrivacyConsentInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"agreePrivacyConsent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"consentType"}},{"kind":"Field","name":{"kind":"Name","value":"consentVersion"}},{"kind":"Field","name":{"kind":"Name","value":"consentAgreedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentWithdrawnAt"}}]}}]}}]} as unknown as DocumentNode<AgreePrivacyConsentMutation, AgreePrivacyConsentMutationVariables>;
export const WithdrawPrivacyConsentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"WithdrawPrivacyConsent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"consentType"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PrivacyConsentType"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"withdrawPrivacyConsent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"consentType"},"value":{"kind":"Variable","name":{"kind":"Name","value":"consentType"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"consentWithdrawnAt"}}]}}]}}]} as unknown as DocumentNode<WithdrawPrivacyConsentMutation, WithdrawPrivacyConsentMutationVariables>;
export const CreateWorkplaceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateWorkplace"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WorkplaceInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createWorkplace"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkplaceFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkplaceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Workplace"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceName"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceAddress"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceRegion"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceSize"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceExemptType"}},{"kind":"Field","name":{"kind":"Name","value":"employerName"}},{"kind":"Field","name":{"kind":"Name","value":"employerPhone"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageAllowances"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"isOrdinary"}}]}},{"kind":"Field","name":{"kind":"Name","value":"wageIncludesWeeklyHoliday"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"workDays"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHolidayDay"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"payMonthOffset"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"hasContract"}},{"kind":"Field","name":{"kind":"Name","value":"contractMonths"}},{"kind":"Field","name":{"kind":"Name","value":"probationMonths"}},{"kind":"Field","name":{"kind":"Name","value":"overtimeClause"}},{"kind":"Field","name":{"kind":"Name","value":"isSimpleLabor"}},{"kind":"Field","name":{"kind":"Name","value":"hasDepartureInsurance"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}},{"kind":"Field","name":{"kind":"Name","value":"endedAt"}}]}}]} as unknown as DocumentNode<CreateWorkplaceMutation, CreateWorkplaceMutationVariables>;
export const UpdateWorkplaceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateWorkplace"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WorkplaceUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateWorkplace"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkplaceFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkplaceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Workplace"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceName"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceAddress"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceRegion"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceSize"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceExemptType"}},{"kind":"Field","name":{"kind":"Name","value":"employerName"}},{"kind":"Field","name":{"kind":"Name","value":"employerPhone"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageAllowances"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"isOrdinary"}}]}},{"kind":"Field","name":{"kind":"Name","value":"wageIncludesWeeklyHoliday"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"workDays"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHolidayDay"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"payMonthOffset"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"hasContract"}},{"kind":"Field","name":{"kind":"Name","value":"contractMonths"}},{"kind":"Field","name":{"kind":"Name","value":"probationMonths"}},{"kind":"Field","name":{"kind":"Name","value":"overtimeClause"}},{"kind":"Field","name":{"kind":"Name","value":"isSimpleLabor"}},{"kind":"Field","name":{"kind":"Name","value":"hasDepartureInsurance"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}},{"kind":"Field","name":{"kind":"Name","value":"endedAt"}}]}}]} as unknown as DocumentNode<UpdateWorkplaceMutation, UpdateWorkplaceMutationVariables>;
export const RemoveWorkplaceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveWorkplace"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"workplaceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeWorkplace"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"workplaceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"workplaceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveWorkplaceMutation, RemoveWorkplaceMutationVariables>;
export const ClockInDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ClockIn"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"workplaceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"clockIn"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"workplaceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"workplaceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkLogFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkLogFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLog"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workDayType"}},{"kind":"Field","name":{"kind":"Name","value":"workMemo"}},{"kind":"Field","name":{"kind":"Name","value":"workSource"}},{"kind":"Field","name":{"kind":"Name","value":"workHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"changedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<ClockInMutation, ClockInMutationVariables>;
export const ClockOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ClockOut"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"workLogId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"clockOut"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"workLogId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"workLogId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkLogFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkLogFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLog"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workDayType"}},{"kind":"Field","name":{"kind":"Name","value":"workMemo"}},{"kind":"Field","name":{"kind":"Name","value":"workSource"}},{"kind":"Field","name":{"kind":"Name","value":"workHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"changedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<ClockOutMutation, ClockOutMutationVariables>;
export const UndoClockOutDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UndoClockOut"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"workLogId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"undoClockOut"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"workLogId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"workLogId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkLogFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkLogFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLog"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workDayType"}},{"kind":"Field","name":{"kind":"Name","value":"workMemo"}},{"kind":"Field","name":{"kind":"Name","value":"workSource"}},{"kind":"Field","name":{"kind":"Name","value":"workHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"changedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<UndoClockOutMutation, UndoClockOutMutationVariables>;
export const CreateWorkLogDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateWorkLog"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLogInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createWorkLog"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkLogFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkLogFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLog"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workDayType"}},{"kind":"Field","name":{"kind":"Name","value":"workMemo"}},{"kind":"Field","name":{"kind":"Name","value":"workSource"}},{"kind":"Field","name":{"kind":"Name","value":"workHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"changedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<CreateWorkLogMutation, CreateWorkLogMutationVariables>;
export const UpdateWorkLogDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateWorkLog"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLogUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateWorkLog"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkLogFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkLogFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLog"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workDayType"}},{"kind":"Field","name":{"kind":"Name","value":"workMemo"}},{"kind":"Field","name":{"kind":"Name","value":"workSource"}},{"kind":"Field","name":{"kind":"Name","value":"workHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"changedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<UpdateWorkLogMutation, UpdateWorkLogMutationVariables>;
export const RemoveWorkLogDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveWorkLog"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"workLogId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeWorkLog"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"workLogId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"workLogId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveWorkLogMutation, RemoveWorkLogMutationVariables>;
export const UploadEvidenceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UploadEvidence"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"file"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Upload"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"evidenceUploader"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"file"},"value":{"kind":"Variable","name":{"kind":"Name","value":"file"}}},{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceValues"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceData"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"grossAmount"}},{"kind":"Field","name":{"kind":"Name","value":"netAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Evidence"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceType"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceTitle"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceDate"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceMime"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceSize"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"aiStatus"}},{"kind":"Field","name":{"kind":"Name","value":"aiData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmedData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}}]}}]} as unknown as DocumentNode<UploadEvidenceMutation, UploadEvidenceMutationVariables>;
export const ExtractEvidenceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ExtractEvidence"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"evidenceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"extractEvidence"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"evidenceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"evidenceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceValues"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceData"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"grossAmount"}},{"kind":"Field","name":{"kind":"Name","value":"netAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Evidence"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceType"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceTitle"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceDate"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceMime"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceSize"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"aiStatus"}},{"kind":"Field","name":{"kind":"Name","value":"aiData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmedData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}}]}}]} as unknown as DocumentNode<ExtractEvidenceMutation, ExtractEvidenceMutationVariables>;
export const ConfirmEvidenceDataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ConfirmEvidenceData"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceDataConfirmInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmEvidenceData"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceValues"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceData"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"grossAmount"}},{"kind":"Field","name":{"kind":"Name","value":"netAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Evidence"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceType"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceTitle"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceDate"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceMime"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceSize"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"aiStatus"}},{"kind":"Field","name":{"kind":"Name","value":"aiData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmedData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}}]}}]} as unknown as DocumentNode<ConfirmEvidenceDataMutation, ConfirmEvidenceDataMutationVariables>;
export const RemoveEvidenceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveEvidence"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"evidenceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeEvidence"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"evidenceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"evidenceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveEvidenceMutation, RemoveEvidenceMutationVariables>;
export const CreateCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CaseInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<CreateCaseMutation, CreateCaseMutationVariables>;
export const UpdateCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CaseUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<UpdateCaseMutation, UpdateCaseMutationVariables>;
export const RemoveCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}}]}}]}}]} as unknown as DocumentNode<RemoveCaseMutation, RemoveCaseMutationVariables>;
export const CloseCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CloseCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"closeCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<CloseCaseMutation, CloseCaseMutationVariables>;
export const MarkCaseFiledDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"MarkCaseFiled"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CaseFiledInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"markCaseFiled"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<MarkCaseFiledMutation, MarkCaseFiledMutationVariables>;
export const ResolveCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ResolveCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CaseResolveInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"resolveCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<ResolveCaseMutation, ResolveCaseMutationVariables>;
export const CalculateWageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CalculateWage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"calculateWage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WageCalculationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WageCalculationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WageCalculation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"calcAsOf"}},{"kind":"Field","name":{"kind":"Name","value":"calcEngineVersion"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"calcScenarios"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assumedSize"}},{"kind":"Field","name":{"kind":"Name","value":"assumptions"}},{"kind":"Field","name":{"kind":"Name","value":"warnings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"dates"}}]}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"alternativeAmount"}},{"kind":"Field","name":{"kind":"Name","value":"hourlyRate"}},{"kind":"Field","name":{"kind":"Name","value":"minutes"}},{"kind":"Field","name":{"kind":"Name","value":"multiplier"}},{"kind":"Field","name":{"kind":"Name","value":"needsReview"}},{"kind":"Field","name":{"kind":"Name","value":"sources"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"months"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"dueAmount"}},{"kind":"Field","name":{"kind":"Name","value":"paidAmount"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"dueAt"}},{"kind":"Field","name":{"kind":"Name","value":"expireAt"}},{"kind":"Field","name":{"kind":"Name","value":"isExpired"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedInterest"}}]}},{"kind":"Field","name":{"kind":"Name","value":"severance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dueAmount"}},{"kind":"Field","name":{"kind":"Name","value":"paidAmount"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"dueAt"}},{"kind":"Field","name":{"kind":"Name","value":"expireAt"}},{"kind":"Field","name":{"kind":"Name","value":"isExpired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"totals"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"due"}},{"kind":"Field","name":{"kind":"Name","value":"paid"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"needsReview"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedInterest"}}]}}]}}]}}]} as unknown as DocumentNode<CalculateWageMutation, CalculateWageMutationVariables>;
export const CreatePetitionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreatePetition"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PetitionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPetition"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PetitionFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PetitionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Petition"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"petitionLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStory"}},{"kind":"Field","name":{"kind":"Name","value":"petitionContentKo"}},{"kind":"Field","name":{"kind":"Name","value":"petitionBackTranslation"}},{"kind":"Field","name":{"kind":"Name","value":"petitionVersion"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<CreatePetitionMutation, CreatePetitionMutationVariables>;
export const UpdatePetitionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdatePetition"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PetitionUpdate"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updatePetition"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PetitionFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PetitionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Petition"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"petitionLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStory"}},{"kind":"Field","name":{"kind":"Name","value":"petitionContentKo"}},{"kind":"Field","name":{"kind":"Name","value":"petitionBackTranslation"}},{"kind":"Field","name":{"kind":"Name","value":"petitionVersion"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<UpdatePetitionMutation, UpdatePetitionMutationVariables>;
export const TranslatePetitionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"TranslatePetition"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"petitionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"translatePetition"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"petitionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"petitionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PetitionFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PetitionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Petition"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"petitionLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStory"}},{"kind":"Field","name":{"kind":"Name","value":"petitionContentKo"}},{"kind":"Field","name":{"kind":"Name","value":"petitionBackTranslation"}},{"kind":"Field","name":{"kind":"Name","value":"petitionVersion"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<TranslatePetitionMutation, TranslatePetitionMutationVariables>;
export const ConfirmPetitionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ConfirmPetition"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PetitionConfirmInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"confirmPetition"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PetitionFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PetitionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Petition"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"petitionLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStory"}},{"kind":"Field","name":{"kind":"Name","value":"petitionContentKo"}},{"kind":"Field","name":{"kind":"Name","value":"petitionBackTranslation"}},{"kind":"Field","name":{"kind":"Name","value":"petitionVersion"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<ConfirmPetitionMutation, ConfirmPetitionMutationVariables>;
export const ReadNotificationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ReadNotification"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"notificationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"readNotification"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"notificationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"notificationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"notificationStatus"}}]}}]}}]} as unknown as DocumentNode<ReadNotificationMutation, ReadNotificationMutationVariables>;
export const ReadAllNotificationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ReadAllNotifications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"readAllNotifications"}}]}}]} as unknown as DocumentNode<ReadAllNotificationsMutation, ReadAllNotificationsMutationVariables>;
export const GetMyProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyProfile"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMyProfile"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"memberNick"}},{"kind":"Field","name":{"kind":"Name","value":"memberPhone"}},{"kind":"Field","name":{"kind":"Name","value":"memberType"}},{"kind":"Field","name":{"kind":"Name","value":"memberLanguage"}}]}}]}}]} as unknown as DocumentNode<GetMyProfileQuery, GetMyProfileQueryVariables>;
export const GetMyPrivacyConsentsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyPrivacyConsents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMyPrivacyConsents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"consentType"}},{"kind":"Field","name":{"kind":"Name","value":"consentVersion"}},{"kind":"Field","name":{"kind":"Name","value":"consentAgreedAt"}},{"kind":"Field","name":{"kind":"Name","value":"consentWithdrawnAt"}}]}}]}}]} as unknown as DocumentNode<GetMyPrivacyConsentsQuery, GetMyPrivacyConsentsQueryVariables>;
export const GetUnreadNotificationCountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUnreadNotificationCount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getUnreadNotificationCount"}}]}}]} as unknown as DocumentNode<GetUnreadNotificationCountQuery, GetUnreadNotificationCountQueryVariables>;
export const GetNotificationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetNotifications"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NotificationsInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getNotifications"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"notificationType"}},{"kind":"Field","name":{"kind":"Name","value":"notificationStatus"}},{"kind":"Field","name":{"kind":"Name","value":"notificationGroup"}},{"kind":"Field","name":{"kind":"Name","value":"notificationRefId"}},{"kind":"Field","name":{"kind":"Name","value":"notificationDate"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}}]} as unknown as DocumentNode<GetNotificationsQuery, GetNotificationsQueryVariables>;
export const GetMyWorkplacesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyWorkplaces"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OrdinaryInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMyWorkplaces"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkplaceFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkplaceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Workplace"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceName"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceAddress"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceRegion"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceIndustry"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceSize"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceExemptType"}},{"kind":"Field","name":{"kind":"Name","value":"employerName"}},{"kind":"Field","name":{"kind":"Name","value":"employerPhone"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageAllowances"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"isOrdinary"}}]}},{"kind":"Field","name":{"kind":"Name","value":"wageIncludesWeeklyHoliday"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"workDays"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHolidayDay"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"payMonthOffset"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"hasContract"}},{"kind":"Field","name":{"kind":"Name","value":"contractMonths"}},{"kind":"Field","name":{"kind":"Name","value":"probationMonths"}},{"kind":"Field","name":{"kind":"Name","value":"overtimeClause"}},{"kind":"Field","name":{"kind":"Name","value":"isSimpleLabor"}},{"kind":"Field","name":{"kind":"Name","value":"hasDepartureInsurance"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}},{"kind":"Field","name":{"kind":"Name","value":"endedAt"}}]}}]} as unknown as DocumentNode<GetMyWorkplacesQuery, GetMyWorkplacesQueryVariables>;
export const GetWorkLogsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetWorkLogs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLogsInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getWorkLogs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WorkLogFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WorkLogFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLog"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workDayType"}},{"kind":"Field","name":{"kind":"Name","value":"workMemo"}},{"kind":"Field","name":{"kind":"Name","value":"workSource"}},{"kind":"Field","name":{"kind":"Name","value":"workHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"workDate"}},{"kind":"Field","name":{"kind":"Name","value":"workStatus"}},{"kind":"Field","name":{"kind":"Name","value":"workStartAt"}},{"kind":"Field","name":{"kind":"Name","value":"workEndAt"}},{"kind":"Field","name":{"kind":"Name","value":"workBreakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"changedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<GetWorkLogsQuery, GetWorkLogsQueryVariables>;
export const GetWorkLogSummaryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetWorkLogSummary"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"WorkLogSummaryInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getWorkLogSummary"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"workedMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"regularMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"overtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"holidayMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"nightMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"workedDays"}},{"kind":"Field","name":{"kind":"Name","value":"absentDays"}},{"kind":"Field","name":{"kind":"Name","value":"paidLeaveDays"}},{"kind":"Field","name":{"kind":"Name","value":"employerClosedDays"}},{"kind":"Field","name":{"kind":"Name","value":"openShifts"}},{"kind":"Field","name":{"kind":"Name","value":"needsWorkplaceSize"}},{"kind":"Field","name":{"kind":"Name","value":"days"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"regularMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"overtimeMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"holidayMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"nightMinutes"}}]}}]}}]}}]} as unknown as DocumentNode<GetWorkLogSummaryQuery, GetWorkLogSummaryQueryVariables>;
export const GetEvidencesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetEvidences"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"EvidencesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getEvidences"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceValues"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"EvidenceData"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"grossAmount"}},{"kind":"Field","name":{"kind":"Name","value":"netAmount"}},{"kind":"Field","name":{"kind":"Name","value":"wageType"}},{"kind":"Field","name":{"kind":"Name","value":"wageAmount"}},{"kind":"Field","name":{"kind":"Name","value":"weeklyHours"}},{"kind":"Field","name":{"kind":"Name","value":"breakMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"payDay"}},{"kind":"Field","name":{"kind":"Name","value":"startedAt"}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"EvidenceFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Evidence"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceType"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceTitle"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceDate"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceMime"}},{"kind":"Field","name":{"kind":"Name","value":"evidenceSize"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"aiStatus"}},{"kind":"Field","name":{"kind":"Name","value":"aiData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}},{"kind":"Field","name":{"kind":"Name","value":"confirmedData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"EvidenceValues"}}]}}]}}]} as unknown as DocumentNode<GetEvidencesQuery, GetEvidencesQueryVariables>;
export const GetEvidenceUrlDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetEvidenceUrl"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"evidenceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getEvidenceUrl"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"evidenceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"evidenceId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]} as unknown as DocumentNode<GetEvidenceUrlQuery, GetEvidenceUrlQueryVariables>;
export const GetMyCasesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyCases"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"MyCasesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMyCases"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<GetMyCasesQuery, GetMyCasesQueryVariables>;
export const GetCaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetCase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getCase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"CaseFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"CaseFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Case"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"workplaceId"}},{"kind":"Field","name":{"kind":"Name","value":"caseTypes"}},{"kind":"Field","name":{"kind":"Name","value":"caseStatus"}},{"kind":"Field","name":{"kind":"Name","value":"caseLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodStart"}},{"kind":"Field","name":{"kind":"Name","value":"casePeriodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"caseReportedAmount"}},{"kind":"Field","name":{"kind":"Name","value":"casePayments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}}]}},{"kind":"Field","name":{"kind":"Name","value":"caseSeverancePaid"}},{"kind":"Field","name":{"kind":"Name","value":"caseDesc"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcAmount"}},{"kind":"Field","name":{"kind":"Name","value":"caseCalcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"caseExpireAt"}},{"kind":"Field","name":{"kind":"Name","value":"caseSettledAmount"}},{"kind":"Field","name":{"kind":"Name","value":"filedAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<GetCaseQuery, GetCaseQueryVariables>;
export const GetCaseEventsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetCaseEvents"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CaseEventsInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getCaseEvents"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"actorId"}},{"kind":"Field","name":{"kind":"Name","value":"eventType"}},{"kind":"Field","name":{"kind":"Name","value":"fromStatus"}},{"kind":"Field","name":{"kind":"Name","value":"toStatus"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}}]} as unknown as DocumentNode<GetCaseEventsQuery, GetCaseEventsQueryVariables>;
export const GetWageCalculationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetWageCalculations"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getWageCalculations"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"WageCalculationFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"WageCalculationFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"WageCalculation"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"calcAsOf"}},{"kind":"Field","name":{"kind":"Name","value":"calcEngineVersion"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"calcScenarios"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"assumedSize"}},{"kind":"Field","name":{"kind":"Name","value":"assumptions"}},{"kind":"Field","name":{"kind":"Name","value":"warnings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"dates"}}]}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"alternativeAmount"}},{"kind":"Field","name":{"kind":"Name","value":"hourlyRate"}},{"kind":"Field","name":{"kind":"Name","value":"minutes"}},{"kind":"Field","name":{"kind":"Name","value":"multiplier"}},{"kind":"Field","name":{"kind":"Name","value":"needsReview"}},{"kind":"Field","name":{"kind":"Name","value":"sources"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"months"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"dueAmount"}},{"kind":"Field","name":{"kind":"Name","value":"paidAmount"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"dueAt"}},{"kind":"Field","name":{"kind":"Name","value":"expireAt"}},{"kind":"Field","name":{"kind":"Name","value":"isExpired"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedInterest"}}]}},{"kind":"Field","name":{"kind":"Name","value":"severance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dueAmount"}},{"kind":"Field","name":{"kind":"Name","value":"paidAmount"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"dueAt"}},{"kind":"Field","name":{"kind":"Name","value":"expireAt"}},{"kind":"Field","name":{"kind":"Name","value":"isExpired"}}]}},{"kind":"Field","name":{"kind":"Name","value":"totals"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"due"}},{"kind":"Field","name":{"kind":"Name","value":"paid"}},{"kind":"Field","name":{"kind":"Name","value":"difference"}},{"kind":"Field","name":{"kind":"Name","value":"needsReview"}},{"kind":"Field","name":{"kind":"Name","value":"estimatedInterest"}}]}}]}}]}}]} as unknown as DocumentNode<GetWageCalculationsQuery, GetWageCalculationsQueryVariables>;
export const GetPetitionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetPetitions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPetitions"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"caseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"caseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PetitionFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"PetitionFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"Petition"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"caseId"}},{"kind":"Field","name":{"kind":"Name","value":"calcVersion"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStatus"}},{"kind":"Field","name":{"kind":"Name","value":"petitionLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"petitionStory"}},{"kind":"Field","name":{"kind":"Name","value":"petitionContentKo"}},{"kind":"Field","name":{"kind":"Name","value":"petitionBackTranslation"}},{"kind":"Field","name":{"kind":"Name","value":"petitionVersion"}},{"kind":"Field","name":{"kind":"Name","value":"confirmedAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<GetPetitionsQuery, GetPetitionsQueryVariables>;
export const GetPetitionPdfDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetPetitionPdf"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"petitionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPetitionPdf"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"petitionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"petitionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]} as unknown as DocumentNode<GetPetitionPdfQuery, GetPetitionPdfQueryVariables>;
export const GetWageRulesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetWageRules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getWageRules"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"effectiveFrom"}},{"kind":"Field","name":{"kind":"Name","value":"effectiveTo"}},{"kind":"Field","name":{"kind":"Name","value":"minHourlyWage"}},{"kind":"Field","name":{"kind":"Name","value":"overtimeRate"}},{"kind":"Field","name":{"kind":"Name","value":"nightRate"}},{"kind":"Field","name":{"kind":"Name","value":"holidayRate"}},{"kind":"Field","name":{"kind":"Name","value":"holidayOver8Rate"}},{"kind":"Field","name":{"kind":"Name","value":"probationMinRate"}},{"kind":"Field","name":{"kind":"Name","value":"lateInterestRate"}},{"kind":"Field","name":{"kind":"Name","value":"limitationYears"}},{"kind":"Field","name":{"kind":"Name","value":"ruleSourceUrls"}},{"kind":"Field","name":{"kind":"Name","value":"ruleCheckedAt"}},{"kind":"Field","name":{"kind":"Name","value":"ruleUsedAt"}}]}}]}}]} as unknown as DocumentNode<GetWageRulesQuery, GetWageRulesQueryVariables>;
export const GetNoticesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetNotices"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NoticesInquiry"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getNotices"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"list"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"_id"}},{"kind":"Field","name":{"kind":"Name","value":"noticeCategory"}},{"kind":"Field","name":{"kind":"Name","value":"noticeStatus"}},{"kind":"Field","name":{"kind":"Name","value":"noticeLanguage"}},{"kind":"Field","name":{"kind":"Name","value":"noticeTitle"}},{"kind":"Field","name":{"kind":"Name","value":"noticeContent"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"metaCounter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}}]} as unknown as DocumentNode<GetNoticesQuery, GetNoticesQueryVariables>;