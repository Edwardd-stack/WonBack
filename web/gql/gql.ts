/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n\tmutation UpdateMemberByAdmin($input: MemberUpdateByAdmin!) {\n\t\tupdateMemberByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tmemberStatus\n\t\t}\n\t}\n": typeof types.UpdateMemberByAdminDocument,
    "\n\tmutation CreateNoticeByAdmin($input: NoticeInput!) {\n\t\tcreateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.CreateNoticeByAdminDocument,
    "\n\tmutation UpdateNoticeByAdmin($input: NoticeUpdate!) {\n\t\tupdateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.UpdateNoticeByAdminDocument,
    "\n\tmutation RemoveNoticeByAdmin($noticeId: String!) {\n\t\tremoveNoticeByAdmin(noticeId: $noticeId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveNoticeByAdminDocument,
    "\n\tmutation CreateWageRuleByAdmin($input: WageRuleInput!) {\n\t\tcreateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.CreateWageRuleByAdminDocument,
    "\n\tmutation UpdateWageRuleByAdmin($input: WageRuleUpdate!) {\n\t\tupdateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.UpdateWageRuleByAdminDocument,
    "\n\tmutation VerifyAgentProfileByAdmin($input: AgentVerifyInput!) {\n\t\tverifyAgentProfileByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tagentStatus\n\t\t}\n\t}\n": typeof types.VerifyAgentProfileByAdminDocument,
    "\n\tmutation CloseCaseByAdmin($caseId: String!) {\n\t\tcloseCaseByAdmin(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n": typeof types.CloseCaseByAdminDocument,
    "\n\tmutation UpdateBoardArticleByAdmin($input: BoardArticleStatusInput!) {\n\t\tupdateBoardArticleByAdmin(input: $input) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n": typeof types.UpdateBoardArticleByAdminDocument,
    "\n\tmutation RemoveCommentByAdmin($commentId: String!) {\n\t\tremoveCommentByAdmin(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveCommentByAdminDocument,
    "\n\tquery GetAllMembersByAdmin($input: MembersInquiry!) {\n\t\tgetAllMembersByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tmemberNick\n\t\t\t\tmemberType\n\t\t\t\tmemberStatus\n\t\t\t\tmemberLanguage\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetAllMembersByAdminDocument,
    "\n\tquery GetAllCasesByAdmin($input: AllCasesInquiry!) {\n\t\tgetAllCasesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseSummaryFields on CaseSummary {\n\t\t_id\n\t\tcaseStatus\n\t\tcaseTypes\n\t\tcaseRegion\n\t\tcaseIndustry\n\t\tcaseLanguage\n\t\tcaseAmountRange\n\t\tcasePeriodMonths\n\t\tmeLiked\n\t}\n": typeof types.GetAllCasesByAdminDocument,
    "\n\tquery GetAllAgentProfilesByAdmin($input: AllAgentsInquiry!) {\n\t\tgetAllAgentProfilesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t\tagentLicenseNo\n\t\t\t\tagentStatusReason\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetAllAgentProfilesByAdminDocument,
    "\n\tquery GetAllBoardArticlesByAdmin($input: AllBoardArticlesInquiry!) {\n\t\tgetAllBoardArticlesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetAllBoardArticlesByAdminDocument,
    "\n\tquery GetDashboardStatsByAdmin {\n\t\tgetDashboardStatsByAdmin {\n\t\t\tmembers\n\t\t\tnewMembers\n\t\t\twaitingAgents\n\t\t\topenCases\n\t\t\tactiveConsultations\n\t\t\tarticles\n\t\t\taiRequests\n\t\t}\n\t}\n": typeof types.GetDashboardStatsByAdminDocument,
    "\n\tmutation CreateAgentProfile($input: AgentProfileInput!) {\n\t\tcreateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": typeof types.CreateAgentProfileDocument,
    "\n\tmutation UpdateAgentProfile($input: AgentProfileUpdate!) {\n\t\tupdateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": typeof types.UpdateAgentProfileDocument,
    "\n\tmutation LikeTargetAgent($agentId: String!) {\n\t\tlikeTargetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": typeof types.LikeTargetAgentDocument,
    "\n\tmutation LikeTargetCase($caseId: String!) {\n\t\tlikeTargetCase(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n": typeof types.LikeTargetCaseDocument,
    "\n\tmutation SubmitCase($caseId: String!) {\n\t\tsubmitCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.SubmitCaseDocument,
    "\n\tmutation WithdrawCase($caseId: String!) {\n\t\twithdrawCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.WithdrawCaseDocument,
    "\n\tmutation RequestConsultation($input: ConsultationRequestInput!) {\n\t\trequestConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.RequestConsultationDocument,
    "\n\tmutation ProposeConsultation($input: ConsultationProposalInput!) {\n\t\tproposeConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.ProposeConsultationDocument,
    "\n\tmutation AcceptConsultation($input: ConsultationAcceptInput!) {\n\t\tacceptConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.AcceptConsultationDocument,
    "\n\tmutation RejectConsultation($consultationId: String!) {\n\t\trejectConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.RejectConsultationDocument,
    "\n\tmutation CancelConsultation($consultationId: String!) {\n\t\tcancelConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.CancelConsultationDocument,
    "\n\tmutation RevokeConsent($consultationId: String!) {\n\t\trevokeConsent(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.RevokeConsentDocument,
    "\n\tmutation FinishConsultation($consultationId: String!) {\n\t\tfinishConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.FinishConsultationDocument,
    "\n\tmutation ReviewPetition($input: PetitionReviewInput!) {\n\t\treviewPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": typeof types.ReviewPetitionDocument,
    "\n\tmutation CreateMessage($input: MessageInput!) {\n\t\tcreateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n": typeof types.CreateMessageDocument,
    "\n\tmutation ReadMessages($consultationId: String!) {\n\t\treadMessages(consultationId: $consultationId)\n\t}\n": typeof types.ReadMessagesDocument,
    "\n\tmutation TranslateMessage($input: MessageTranslateInput!) {\n\t\ttranslateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n": typeof types.TranslateMessageDocument,
    "\n\tquery GetAgents($input: AgentsInquiry!) {\n\t\tgetAgents(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment AgentFields on AgentProfile {\n\t\t_id\n\t\tmemberId\n\t\tagentStatus\n\t\tagentType\n\t\tagentName\n\t\tagentOrganization\n\t\tagentLanguages\n\t\tagentRegions\n\t\tagentCaseTypes\n\t\tagentIntro\n\t\tagentLikes\n\t\tmeLiked\n\t\tagentVersion\n\t}\n": typeof types.GetAgentsDocument,
    "\n\tquery GetAgent($agentId: String!) {\n\t\tgetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": typeof types.GetAgentDocument,
    "\n\tquery GetMyAgentProfile {\n\t\tgetMyAgentProfile {\n\t\t\t...AgentFields\n\t\t\tagentLicenseNo\n\t\t\tagentStatusReason\n\t\t}\n\t}\n": typeof types.GetMyAgentProfileDocument,
    "\n\tquery GetOpenCases($input: OpenCasesInquiry!) {\n\t\tgetOpenCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetOpenCasesDocument,
    "\n\tquery GetMyConsultations($input: ConsultationsInquiry!) {\n\t\tgetMyConsultations(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ConsultationFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ConsultationFields on Consultation {\n\t\t_id\n\t\tcaseId\n\t\tagentId\n\t\trequestedBy\n\t\tconsultationStatus\n\t\tconsentScopes\n\t\tconsentGivenAt\n\t\tconsentRevokedAt\n\t\tconsultationMessage\n\t\tcreatedAt\n\t\tworkerNick\n\t\tagentName\n\t\tagentType\n\t\tunreadMessages\n\t\tcaseSummary {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n": typeof types.GetMyConsultationsDocument,
    "\n\tquery GetConsultation($consultationId: String!) {\n\t\tgetConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": typeof types.GetConsultationDocument,
    "\n\tquery GetMessages($input: MessagesInquiry!) {\n\t\tgetMessages(input: $input) {\n\t\t\tlist {\n\t\t\t\t...MessageFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment MessageFields on ConsultationMessage {\n\t\t_id\n\t\tsenderId\n\t\tmessageContent\n\t\tmessageTranslations {\n\t\t\tlanguage\n\t\t\ttext\n\t\t}\n\t\treadAt\n\t\tcreatedAt\n\t}\n": typeof types.GetMessagesDocument,
    "\n\tmutation CreateBoardArticle($input: BoardArticleInput!) {\n\t\tcreateBoardArticle(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.CreateBoardArticleDocument,
    "\n\tmutation UpdateBoardArticle($input: BoardArticleUpdate!) {\n\t\tupdateBoardArticle(input: $input) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n": typeof types.UpdateBoardArticleDocument,
    "\n\tmutation RemoveBoardArticle($articleId: String!) {\n\t\tremoveBoardArticle(articleId: $articleId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveBoardArticleDocument,
    "\n\tmutation LikeTargetBoardArticle($articleId: String!) {\n\t\tlikeTargetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n": typeof types.LikeTargetBoardArticleDocument,
    "\n\tmutation CreateComment($input: CommentInput!) {\n\t\tcreateComment(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.CreateCommentDocument,
    "\n\tmutation UpdateComment($input: CommentUpdate!) {\n\t\tupdateComment(input: $input) {\n\t\t\t...CommentFields\n\t\t}\n\t}\n": typeof types.UpdateCommentDocument,
    "\n\tmutation RemoveComment($commentId: String!) {\n\t\tremoveComment(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveCommentDocument,
    "\n\tquery GetBoardArticles($input: BoardArticlesInquiry!) {\n\t\tgetBoardArticles(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ArticleFields on BoardArticle {\n\t\t_id\n\t\tarticleCategory\n\t\tarticleStatus\n\t\tarticleLanguage\n\t\tarticleTitle\n\t\tarticleLikes\n\t\tarticleComments\n\t\tcreatedAt\n\t\tisMine\n\t\tmeLiked\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n\tfragment WriterFields on Writer {\n\t\tname\n\t\tmemberType\n\t\tagentId\n\t}\n": typeof types.GetBoardArticlesDocument,
    "\n\tquery GetBoardArticle($articleId: String!) {\n\t\tgetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n": typeof types.GetBoardArticleDocument,
    "\n\tquery GetComments($input: CommentsInquiry!) {\n\t\tgetComments(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CommentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CommentFields on Comment {\n\t\t_id\n\t\tcommentContent\n\t\tcreatedAt\n\t\tisMine\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n": typeof types.GetCommentsDocument,
    "\n\tquery GetPublicStats {\n\t\tgetPublicStats {\n\t\t\tminimum\n\t\t\tbyCaseType {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyRegion {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyIndustry {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetPublicStatsDocument,
    "\n\tmutation Signup($input: MemberInput!) {\n\t\tsignup(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n": typeof types.SignupDocument,
    "\n\tmutation Login($input: LoginInput!) {\n\t\tlogin(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n": typeof types.LoginDocument,
    "\n\tmutation AgreePrivacyConsent($input: PrivacyConsentInput!) {\n\t\tagreePrivacyConsent(input: $input) {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n": typeof types.AgreePrivacyConsentDocument,
    "\n\tmutation WithdrawPrivacyConsent($consentType: PrivacyConsentType!) {\n\t\twithdrawPrivacyConsent(consentType: $consentType) {\n\t\t\t_id\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n": typeof types.WithdrawPrivacyConsentDocument,
    "\n\tmutation CreateWorkplace($input: WorkplaceInput!) {\n\t\tcreateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n": typeof types.CreateWorkplaceDocument,
    "\n\tmutation UpdateWorkplace($input: WorkplaceUpdate!) {\n\t\tupdateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n": typeof types.UpdateWorkplaceDocument,
    "\n\tmutation RemoveWorkplace($workplaceId: String!) {\n\t\tremoveWorkplace(workplaceId: $workplaceId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveWorkplaceDocument,
    "\n\tmutation ClockIn($workplaceId: String!) {\n\t\tclockIn(workplaceId: $workplaceId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": typeof types.ClockInDocument,
    "\n\tmutation ClockOut($workLogId: String!) {\n\t\tclockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": typeof types.ClockOutDocument,
    "\n\tmutation UndoClockOut($workLogId: String!) {\n\t\tundoClockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": typeof types.UndoClockOutDocument,
    "\n\tmutation CreateWorkLog($input: WorkLogInput!) {\n\t\tcreateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": typeof types.CreateWorkLogDocument,
    "\n\tmutation UpdateWorkLog($input: WorkLogUpdate!) {\n\t\tupdateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": typeof types.UpdateWorkLogDocument,
    "\n\tmutation RemoveWorkLog($workLogId: String!) {\n\t\tremoveWorkLog(workLogId: $workLogId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveWorkLogDocument,
    "\n\tmutation UploadEvidence($file: Upload!, $input: EvidenceInput!) {\n\t\tevidenceUploader(file: $file, input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n": typeof types.UploadEvidenceDocument,
    "\n\tmutation ExtractEvidence($evidenceId: String!) {\n\t\textractEvidence(evidenceId: $evidenceId) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n": typeof types.ExtractEvidenceDocument,
    "\n\tmutation ConfirmEvidenceData($input: EvidenceDataConfirmInput!) {\n\t\tconfirmEvidenceData(input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n": typeof types.ConfirmEvidenceDataDocument,
    "\n\tmutation RemoveEvidence($evidenceId: String!) {\n\t\tremoveEvidence(evidenceId: $evidenceId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveEvidenceDocument,
    "\n\tmutation CreateCase($input: CaseInput!) {\n\t\tcreateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.CreateCaseDocument,
    "\n\tmutation UpdateCase($input: CaseUpdate!) {\n\t\tupdateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.UpdateCaseDocument,
    "\n\tmutation RemoveCase($caseId: String!) {\n\t\tremoveCase(caseId: $caseId) {\n\t\t\t_id\n\t\t}\n\t}\n": typeof types.RemoveCaseDocument,
    "\n\tmutation CloseCase($caseId: String!) {\n\t\tcloseCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.CloseCaseDocument,
    "\n\tmutation MarkCaseFiled($input: CaseFiledInput!) {\n\t\tmarkCaseFiled(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.MarkCaseFiledDocument,
    "\n\tmutation ResolveCase($input: CaseResolveInput!) {\n\t\tresolveCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.ResolveCaseDocument,
    "\n\tmutation CalculateWage($caseId: String!) {\n\t\tcalculateWage(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n": typeof types.CalculateWageDocument,
    "\n\tmutation CreatePetition($input: PetitionInput!) {\n\t\tcreatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": typeof types.CreatePetitionDocument,
    "\n\tmutation UpdatePetition($input: PetitionUpdate!) {\n\t\tupdatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": typeof types.UpdatePetitionDocument,
    "\n\tmutation TranslatePetition($petitionId: String!) {\n\t\ttranslatePetition(petitionId: $petitionId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": typeof types.TranslatePetitionDocument,
    "\n\tmutation ConfirmPetition($input: PetitionConfirmInput!) {\n\t\tconfirmPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": typeof types.ConfirmPetitionDocument,
    "\n\tmutation ReadNotification($notificationId: String!) {\n\t\treadNotification(notificationId: $notificationId) {\n\t\t\t_id\n\t\t\tnotificationStatus\n\t\t}\n\t}\n": typeof types.ReadNotificationDocument,
    "\n\tmutation ReadAllNotifications {\n\t\treadAllNotifications\n\t}\n": typeof types.ReadAllNotificationsDocument,
    "\n\tquery GetMyProfile {\n\t\tgetMyProfile {\n\t\t\t_id\n\t\t\tmemberNick\n\t\t\tmemberPhone\n\t\t\tmemberType\n\t\t\tmemberLanguage\n\t\t}\n\t}\n": typeof types.GetMyProfileDocument,
    "\n\tquery GetMyPrivacyConsents {\n\t\tgetMyPrivacyConsents {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n": typeof types.GetMyPrivacyConsentsDocument,
    "\n\tquery GetUnreadNotificationCount {\n\t\tgetUnreadNotificationCount\n\t}\n": typeof types.GetUnreadNotificationCountDocument,
    "\n\tquery GetNotifications($input: NotificationsInquiry!) {\n\t\tgetNotifications(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnotificationType\n\t\t\t\tnotificationStatus\n\t\t\t\tnotificationGroup\n\t\t\t\tnotificationRefId\n\t\t\t\tnotificationDate\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetNotificationsDocument,
    "\n\tquery GetMyWorkplaces($input: OrdinaryInquiry!) {\n\t\tgetMyWorkplaces(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkplaceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkplaceFields on Workplace {\n\t\t_id\n\t\tworkplaceName\n\t\tworkplaceAddress\n\t\tworkplaceRegion\n\t\tworkplaceIndustry\n\t\tworkplaceSize\n\t\tworkplaceExemptType\n\t\temployerName\n\t\temployerPhone\n\t\twageType\n\t\twageAmount\n\t\twageAllowances {\n\t\t\tname\n\t\t\tamount\n\t\t\tisOrdinary\n\t\t}\n\t\twageIncludesWeeklyHoliday\n\t\tweeklyHours\n\t\tworkDays\n\t\tweeklyHolidayDay\n\t\tpayDay\n\t\tpayMonthOffset\n\t\tbreakMinutes\n\t\thasContract\n\t\tcontractMonths\n\t\tprobationMonths\n\t\tovertimeClause\n\t\tisSimpleLabor\n\t\thasDepartureInsurance\n\t\tstartedAt\n\t\tendedAt\n\t}\n": typeof types.GetMyWorkplacesDocument,
    "\n\tquery GetWorkLogs($input: WorkLogsInquiry!) {\n\t\tgetWorkLogs(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkLogFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkLogFields on WorkLog {\n\t\t_id\n\t\tworkplaceId\n\t\tworkDate\n\t\tworkStatus\n\t\tworkStartAt\n\t\tworkEndAt\n\t\tworkBreakMinutes\n\t\tworkDayType\n\t\tworkMemo\n\t\tworkSource\n\t\tworkHistory {\n\t\t\tworkDate\n\t\t\tworkStatus\n\t\t\tworkStartAt\n\t\t\tworkEndAt\n\t\t\tworkBreakMinutes\n\t\t\tchangedAt\n\t\t}\n\t\tupdatedAt\n\t}\n": typeof types.GetWorkLogsDocument,
    "\n\tquery GetWorkLogSummary($input: WorkLogSummaryInput!) {\n\t\tgetWorkLogSummary(input: $input) {\n\t\t\tmonth\n\t\t\tworkedMinutes\n\t\t\tregularMinutes\n\t\t\tovertimeMinutes\n\t\t\tholidayMinutes\n\t\t\tnightMinutes\n\t\t\tworkedDays\n\t\t\tabsentDays\n\t\t\tpaidLeaveDays\n\t\t\temployerClosedDays\n\t\t\topenShifts\n\t\t\tneedsWorkplaceSize\n\t\t\tdays {\n\t\t\t\tdate\n\t\t\t\tregularMinutes\n\t\t\t\tovertimeMinutes\n\t\t\t\tholidayMinutes\n\t\t\t\tnightMinutes\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetWorkLogSummaryDocument,
    "\n\tquery GetEvidences($input: EvidencesInquiry!) {\n\t\tgetEvidences(input: $input) {\n\t\t\tlist {\n\t\t\t\t...EvidenceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment EvidenceFields on Evidence {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseId\n\t\tevidenceType\n\t\tevidenceTitle\n\t\tevidenceDate\n\t\tevidenceMime\n\t\tevidenceSize\n\t\tcreatedAt\n\t\taiStatus\n\t\taiData {\n\t\t\t...EvidenceValues\n\t\t}\n\t\tconfirmedData {\n\t\t\t...EvidenceValues\n\t\t}\n\t}\n\tfragment EvidenceValues on EvidenceData {\n\t\tmonth\n\t\tgrossAmount\n\t\tnetAmount\n\t\twageType\n\t\twageAmount\n\t\tweeklyHours\n\t\tbreakMinutes\n\t\tpayDay\n\t\tstartedAt\n\t}\n": typeof types.GetEvidencesDocument,
    "\n\tquery GetEvidenceUrl($evidenceId: String!) {\n\t\tgetEvidenceUrl(evidenceId: $evidenceId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n": typeof types.GetEvidenceUrlDocument,
    "\n\tquery GetMyCases($input: MyCasesInquiry!) {\n\t\tgetMyCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseFields on Case {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseTypes\n\t\tcaseStatus\n\t\tcaseLanguage\n\t\tcasePeriodStart\n\t\tcasePeriodEnd\n\t\tcaseReportedAmount\n\t\tcasePayments {\n\t\t\tmonth\n\t\t\tamount\n\t\t}\n\t\tcaseSeverancePaid\n\t\tcaseDesc\n\t\tcaseCalcAmount\n\t\tcaseCalcVersion\n\t\tcaseExpireAt\n\t\tcaseSettledAmount\n\t\tfiledAt\n\t\tresolvedAt\n\t\tcreatedAt\n\t\tupdatedAt\n\t}\n": typeof types.GetMyCasesDocument,
    "\n\tquery GetCase($caseId: String!) {\n\t\tgetCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": typeof types.GetCaseDocument,
    "\n\tquery GetCaseEvents($input: CaseEventsInquiry!) {\n\t\tgetCaseEvents(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tactorId\n\t\t\t\teventType\n\t\t\t\tfromStatus\n\t\t\t\ttoStatus\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetCaseEventsDocument,
    "\n\tquery GetWageCalculations($caseId: String!) {\n\t\tgetWageCalculations(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n\tfragment WageCalculationFields on WageCalculation {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tcalcAsOf\n\t\tcalcEngineVersion\n\t\tcreatedAt\n\t\tcalcScenarios {\n\t\t\tassumedSize\n\t\t\tassumptions\n\t\t\twarnings {\n\t\t\t\tcode\n\t\t\t\tdates\n\t\t\t}\n\t\t\titems {\n\t\t\t\ttype\n\t\t\t\tmonth\n\t\t\t\tamount\n\t\t\t\talternativeAmount\n\t\t\t\thourlyRate\n\t\t\t\tminutes\n\t\t\t\tmultiplier\n\t\t\t\tneedsReview\n\t\t\t\tsources {\n\t\t\t\t\ttitle\n\t\t\t\t\turl\n\t\t\t\t}\n\t\t\t}\n\t\t\tmonths {\n\t\t\t\tmonth\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t\tseverance {\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t}\n\t\t\ttotals {\n\t\t\t\tdue\n\t\t\t\tpaid\n\t\t\t\tdifference\n\t\t\t\tneedsReview\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetWageCalculationsDocument,
    "\n\tquery GetPetitions($caseId: String!) {\n\t\tgetPetitions(caseId: $caseId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n\tfragment PetitionFields on Petition {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tpetitionStatus\n\t\tpetitionLanguage\n\t\tpetitionStory\n\t\tpetitionContentKo\n\t\tpetitionBackTranslation\n\t\tpetitionVersion\n\t\tconfirmedAt\n\t\tupdatedAt\n\t}\n": typeof types.GetPetitionsDocument,
    "\n\tquery GetPetitionPdf($petitionId: String!) {\n\t\tgetPetitionPdf(petitionId: $petitionId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n": typeof types.GetPetitionPdfDocument,
    "\n\tquery GetWageRules {\n\t\tgetWageRules {\n\t\t\t_id\n\t\t\teffectiveFrom\n\t\t\teffectiveTo\n\t\t\tminHourlyWage\n\t\t\tovertimeRate\n\t\t\tnightRate\n\t\t\tholidayRate\n\t\t\tholidayOver8Rate\n\t\t\tprobationMinRate\n\t\t\tlateInterestRate\n\t\t\tlimitationYears\n\t\t\truleSourceUrls\n\t\t\truleCheckedAt\n\t\t\truleUsedAt\n\t\t}\n\t}\n": typeof types.GetWageRulesDocument,
    "\n\tquery GetNotices($input: NoticesInquiry!) {\n\t\tgetNotices(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnoticeCategory\n\t\t\t\tnoticeStatus\n\t\t\t\tnoticeLanguage\n\t\t\t\tnoticeTitle\n\t\t\t\tnoticeContent\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": typeof types.GetNoticesDocument,
};
const documents: Documents = {
    "\n\tmutation UpdateMemberByAdmin($input: MemberUpdateByAdmin!) {\n\t\tupdateMemberByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tmemberStatus\n\t\t}\n\t}\n": types.UpdateMemberByAdminDocument,
    "\n\tmutation CreateNoticeByAdmin($input: NoticeInput!) {\n\t\tcreateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": types.CreateNoticeByAdminDocument,
    "\n\tmutation UpdateNoticeByAdmin($input: NoticeUpdate!) {\n\t\tupdateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": types.UpdateNoticeByAdminDocument,
    "\n\tmutation RemoveNoticeByAdmin($noticeId: String!) {\n\t\tremoveNoticeByAdmin(noticeId: $noticeId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveNoticeByAdminDocument,
    "\n\tmutation CreateWageRuleByAdmin($input: WageRuleInput!) {\n\t\tcreateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": types.CreateWageRuleByAdminDocument,
    "\n\tmutation UpdateWageRuleByAdmin($input: WageRuleUpdate!) {\n\t\tupdateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": types.UpdateWageRuleByAdminDocument,
    "\n\tmutation VerifyAgentProfileByAdmin($input: AgentVerifyInput!) {\n\t\tverifyAgentProfileByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tagentStatus\n\t\t}\n\t}\n": types.VerifyAgentProfileByAdminDocument,
    "\n\tmutation CloseCaseByAdmin($caseId: String!) {\n\t\tcloseCaseByAdmin(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n": types.CloseCaseByAdminDocument,
    "\n\tmutation UpdateBoardArticleByAdmin($input: BoardArticleStatusInput!) {\n\t\tupdateBoardArticleByAdmin(input: $input) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n": types.UpdateBoardArticleByAdminDocument,
    "\n\tmutation RemoveCommentByAdmin($commentId: String!) {\n\t\tremoveCommentByAdmin(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveCommentByAdminDocument,
    "\n\tquery GetAllMembersByAdmin($input: MembersInquiry!) {\n\t\tgetAllMembersByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tmemberNick\n\t\t\t\tmemberType\n\t\t\t\tmemberStatus\n\t\t\t\tmemberLanguage\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": types.GetAllMembersByAdminDocument,
    "\n\tquery GetAllCasesByAdmin($input: AllCasesInquiry!) {\n\t\tgetAllCasesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseSummaryFields on CaseSummary {\n\t\t_id\n\t\tcaseStatus\n\t\tcaseTypes\n\t\tcaseRegion\n\t\tcaseIndustry\n\t\tcaseLanguage\n\t\tcaseAmountRange\n\t\tcasePeriodMonths\n\t\tmeLiked\n\t}\n": types.GetAllCasesByAdminDocument,
    "\n\tquery GetAllAgentProfilesByAdmin($input: AllAgentsInquiry!) {\n\t\tgetAllAgentProfilesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t\tagentLicenseNo\n\t\t\t\tagentStatusReason\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": types.GetAllAgentProfilesByAdminDocument,
    "\n\tquery GetAllBoardArticlesByAdmin($input: AllBoardArticlesInquiry!) {\n\t\tgetAllBoardArticlesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": types.GetAllBoardArticlesByAdminDocument,
    "\n\tquery GetDashboardStatsByAdmin {\n\t\tgetDashboardStatsByAdmin {\n\t\t\tmembers\n\t\t\tnewMembers\n\t\t\twaitingAgents\n\t\t\topenCases\n\t\t\tactiveConsultations\n\t\t\tarticles\n\t\t\taiRequests\n\t\t}\n\t}\n": types.GetDashboardStatsByAdminDocument,
    "\n\tmutation CreateAgentProfile($input: AgentProfileInput!) {\n\t\tcreateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": types.CreateAgentProfileDocument,
    "\n\tmutation UpdateAgentProfile($input: AgentProfileUpdate!) {\n\t\tupdateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": types.UpdateAgentProfileDocument,
    "\n\tmutation LikeTargetAgent($agentId: String!) {\n\t\tlikeTargetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": types.LikeTargetAgentDocument,
    "\n\tmutation LikeTargetCase($caseId: String!) {\n\t\tlikeTargetCase(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n": types.LikeTargetCaseDocument,
    "\n\tmutation SubmitCase($caseId: String!) {\n\t\tsubmitCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.SubmitCaseDocument,
    "\n\tmutation WithdrawCase($caseId: String!) {\n\t\twithdrawCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.WithdrawCaseDocument,
    "\n\tmutation RequestConsultation($input: ConsultationRequestInput!) {\n\t\trequestConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.RequestConsultationDocument,
    "\n\tmutation ProposeConsultation($input: ConsultationProposalInput!) {\n\t\tproposeConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.ProposeConsultationDocument,
    "\n\tmutation AcceptConsultation($input: ConsultationAcceptInput!) {\n\t\tacceptConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.AcceptConsultationDocument,
    "\n\tmutation RejectConsultation($consultationId: String!) {\n\t\trejectConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.RejectConsultationDocument,
    "\n\tmutation CancelConsultation($consultationId: String!) {\n\t\tcancelConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.CancelConsultationDocument,
    "\n\tmutation RevokeConsent($consultationId: String!) {\n\t\trevokeConsent(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.RevokeConsentDocument,
    "\n\tmutation FinishConsultation($consultationId: String!) {\n\t\tfinishConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.FinishConsultationDocument,
    "\n\tmutation ReviewPetition($input: PetitionReviewInput!) {\n\t\treviewPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": types.ReviewPetitionDocument,
    "\n\tmutation CreateMessage($input: MessageInput!) {\n\t\tcreateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n": types.CreateMessageDocument,
    "\n\tmutation ReadMessages($consultationId: String!) {\n\t\treadMessages(consultationId: $consultationId)\n\t}\n": types.ReadMessagesDocument,
    "\n\tmutation TranslateMessage($input: MessageTranslateInput!) {\n\t\ttranslateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n": types.TranslateMessageDocument,
    "\n\tquery GetAgents($input: AgentsInquiry!) {\n\t\tgetAgents(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment AgentFields on AgentProfile {\n\t\t_id\n\t\tmemberId\n\t\tagentStatus\n\t\tagentType\n\t\tagentName\n\t\tagentOrganization\n\t\tagentLanguages\n\t\tagentRegions\n\t\tagentCaseTypes\n\t\tagentIntro\n\t\tagentLikes\n\t\tmeLiked\n\t\tagentVersion\n\t}\n": types.GetAgentsDocument,
    "\n\tquery GetAgent($agentId: String!) {\n\t\tgetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n": types.GetAgentDocument,
    "\n\tquery GetMyAgentProfile {\n\t\tgetMyAgentProfile {\n\t\t\t...AgentFields\n\t\t\tagentLicenseNo\n\t\t\tagentStatusReason\n\t\t}\n\t}\n": types.GetMyAgentProfileDocument,
    "\n\tquery GetOpenCases($input: OpenCasesInquiry!) {\n\t\tgetOpenCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": types.GetOpenCasesDocument,
    "\n\tquery GetMyConsultations($input: ConsultationsInquiry!) {\n\t\tgetMyConsultations(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ConsultationFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ConsultationFields on Consultation {\n\t\t_id\n\t\tcaseId\n\t\tagentId\n\t\trequestedBy\n\t\tconsultationStatus\n\t\tconsentScopes\n\t\tconsentGivenAt\n\t\tconsentRevokedAt\n\t\tconsultationMessage\n\t\tcreatedAt\n\t\tworkerNick\n\t\tagentName\n\t\tagentType\n\t\tunreadMessages\n\t\tcaseSummary {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n": types.GetMyConsultationsDocument,
    "\n\tquery GetConsultation($consultationId: String!) {\n\t\tgetConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n": types.GetConsultationDocument,
    "\n\tquery GetMessages($input: MessagesInquiry!) {\n\t\tgetMessages(input: $input) {\n\t\t\tlist {\n\t\t\t\t...MessageFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment MessageFields on ConsultationMessage {\n\t\t_id\n\t\tsenderId\n\t\tmessageContent\n\t\tmessageTranslations {\n\t\t\tlanguage\n\t\t\ttext\n\t\t}\n\t\treadAt\n\t\tcreatedAt\n\t}\n": types.GetMessagesDocument,
    "\n\tmutation CreateBoardArticle($input: BoardArticleInput!) {\n\t\tcreateBoardArticle(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": types.CreateBoardArticleDocument,
    "\n\tmutation UpdateBoardArticle($input: BoardArticleUpdate!) {\n\t\tupdateBoardArticle(input: $input) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n": types.UpdateBoardArticleDocument,
    "\n\tmutation RemoveBoardArticle($articleId: String!) {\n\t\tremoveBoardArticle(articleId: $articleId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveBoardArticleDocument,
    "\n\tmutation LikeTargetBoardArticle($articleId: String!) {\n\t\tlikeTargetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n": types.LikeTargetBoardArticleDocument,
    "\n\tmutation CreateComment($input: CommentInput!) {\n\t\tcreateComment(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n": types.CreateCommentDocument,
    "\n\tmutation UpdateComment($input: CommentUpdate!) {\n\t\tupdateComment(input: $input) {\n\t\t\t...CommentFields\n\t\t}\n\t}\n": types.UpdateCommentDocument,
    "\n\tmutation RemoveComment($commentId: String!) {\n\t\tremoveComment(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveCommentDocument,
    "\n\tquery GetBoardArticles($input: BoardArticlesInquiry!) {\n\t\tgetBoardArticles(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ArticleFields on BoardArticle {\n\t\t_id\n\t\tarticleCategory\n\t\tarticleStatus\n\t\tarticleLanguage\n\t\tarticleTitle\n\t\tarticleLikes\n\t\tarticleComments\n\t\tcreatedAt\n\t\tisMine\n\t\tmeLiked\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n\tfragment WriterFields on Writer {\n\t\tname\n\t\tmemberType\n\t\tagentId\n\t}\n": types.GetBoardArticlesDocument,
    "\n\tquery GetBoardArticle($articleId: String!) {\n\t\tgetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n": types.GetBoardArticleDocument,
    "\n\tquery GetComments($input: CommentsInquiry!) {\n\t\tgetComments(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CommentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CommentFields on Comment {\n\t\t_id\n\t\tcommentContent\n\t\tcreatedAt\n\t\tisMine\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n": types.GetCommentsDocument,
    "\n\tquery GetPublicStats {\n\t\tgetPublicStats {\n\t\t\tminimum\n\t\t\tbyCaseType {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyRegion {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyIndustry {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t}\n\t}\n": types.GetPublicStatsDocument,
    "\n\tmutation Signup($input: MemberInput!) {\n\t\tsignup(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n": types.SignupDocument,
    "\n\tmutation Login($input: LoginInput!) {\n\t\tlogin(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n": types.LoginDocument,
    "\n\tmutation AgreePrivacyConsent($input: PrivacyConsentInput!) {\n\t\tagreePrivacyConsent(input: $input) {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n": types.AgreePrivacyConsentDocument,
    "\n\tmutation WithdrawPrivacyConsent($consentType: PrivacyConsentType!) {\n\t\twithdrawPrivacyConsent(consentType: $consentType) {\n\t\t\t_id\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n": types.WithdrawPrivacyConsentDocument,
    "\n\tmutation CreateWorkplace($input: WorkplaceInput!) {\n\t\tcreateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n": types.CreateWorkplaceDocument,
    "\n\tmutation UpdateWorkplace($input: WorkplaceUpdate!) {\n\t\tupdateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n": types.UpdateWorkplaceDocument,
    "\n\tmutation RemoveWorkplace($workplaceId: String!) {\n\t\tremoveWorkplace(workplaceId: $workplaceId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveWorkplaceDocument,
    "\n\tmutation ClockIn($workplaceId: String!) {\n\t\tclockIn(workplaceId: $workplaceId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": types.ClockInDocument,
    "\n\tmutation ClockOut($workLogId: String!) {\n\t\tclockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": types.ClockOutDocument,
    "\n\tmutation UndoClockOut($workLogId: String!) {\n\t\tundoClockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": types.UndoClockOutDocument,
    "\n\tmutation CreateWorkLog($input: WorkLogInput!) {\n\t\tcreateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": types.CreateWorkLogDocument,
    "\n\tmutation UpdateWorkLog($input: WorkLogUpdate!) {\n\t\tupdateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n": types.UpdateWorkLogDocument,
    "\n\tmutation RemoveWorkLog($workLogId: String!) {\n\t\tremoveWorkLog(workLogId: $workLogId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveWorkLogDocument,
    "\n\tmutation UploadEvidence($file: Upload!, $input: EvidenceInput!) {\n\t\tevidenceUploader(file: $file, input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n": types.UploadEvidenceDocument,
    "\n\tmutation ExtractEvidence($evidenceId: String!) {\n\t\textractEvidence(evidenceId: $evidenceId) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n": types.ExtractEvidenceDocument,
    "\n\tmutation ConfirmEvidenceData($input: EvidenceDataConfirmInput!) {\n\t\tconfirmEvidenceData(input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n": types.ConfirmEvidenceDataDocument,
    "\n\tmutation RemoveEvidence($evidenceId: String!) {\n\t\tremoveEvidence(evidenceId: $evidenceId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveEvidenceDocument,
    "\n\tmutation CreateCase($input: CaseInput!) {\n\t\tcreateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.CreateCaseDocument,
    "\n\tmutation UpdateCase($input: CaseUpdate!) {\n\t\tupdateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.UpdateCaseDocument,
    "\n\tmutation RemoveCase($caseId: String!) {\n\t\tremoveCase(caseId: $caseId) {\n\t\t\t_id\n\t\t}\n\t}\n": types.RemoveCaseDocument,
    "\n\tmutation CloseCase($caseId: String!) {\n\t\tcloseCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.CloseCaseDocument,
    "\n\tmutation MarkCaseFiled($input: CaseFiledInput!) {\n\t\tmarkCaseFiled(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.MarkCaseFiledDocument,
    "\n\tmutation ResolveCase($input: CaseResolveInput!) {\n\t\tresolveCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.ResolveCaseDocument,
    "\n\tmutation CalculateWage($caseId: String!) {\n\t\tcalculateWage(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n": types.CalculateWageDocument,
    "\n\tmutation CreatePetition($input: PetitionInput!) {\n\t\tcreatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": types.CreatePetitionDocument,
    "\n\tmutation UpdatePetition($input: PetitionUpdate!) {\n\t\tupdatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": types.UpdatePetitionDocument,
    "\n\tmutation TranslatePetition($petitionId: String!) {\n\t\ttranslatePetition(petitionId: $petitionId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": types.TranslatePetitionDocument,
    "\n\tmutation ConfirmPetition($input: PetitionConfirmInput!) {\n\t\tconfirmPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n": types.ConfirmPetitionDocument,
    "\n\tmutation ReadNotification($notificationId: String!) {\n\t\treadNotification(notificationId: $notificationId) {\n\t\t\t_id\n\t\t\tnotificationStatus\n\t\t}\n\t}\n": types.ReadNotificationDocument,
    "\n\tmutation ReadAllNotifications {\n\t\treadAllNotifications\n\t}\n": types.ReadAllNotificationsDocument,
    "\n\tquery GetMyProfile {\n\t\tgetMyProfile {\n\t\t\t_id\n\t\t\tmemberNick\n\t\t\tmemberPhone\n\t\t\tmemberType\n\t\t\tmemberLanguage\n\t\t}\n\t}\n": types.GetMyProfileDocument,
    "\n\tquery GetMyPrivacyConsents {\n\t\tgetMyPrivacyConsents {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n": types.GetMyPrivacyConsentsDocument,
    "\n\tquery GetUnreadNotificationCount {\n\t\tgetUnreadNotificationCount\n\t}\n": types.GetUnreadNotificationCountDocument,
    "\n\tquery GetNotifications($input: NotificationsInquiry!) {\n\t\tgetNotifications(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnotificationType\n\t\t\t\tnotificationStatus\n\t\t\t\tnotificationGroup\n\t\t\t\tnotificationRefId\n\t\t\t\tnotificationDate\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": types.GetNotificationsDocument,
    "\n\tquery GetMyWorkplaces($input: OrdinaryInquiry!) {\n\t\tgetMyWorkplaces(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkplaceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkplaceFields on Workplace {\n\t\t_id\n\t\tworkplaceName\n\t\tworkplaceAddress\n\t\tworkplaceRegion\n\t\tworkplaceIndustry\n\t\tworkplaceSize\n\t\tworkplaceExemptType\n\t\temployerName\n\t\temployerPhone\n\t\twageType\n\t\twageAmount\n\t\twageAllowances {\n\t\t\tname\n\t\t\tamount\n\t\t\tisOrdinary\n\t\t}\n\t\twageIncludesWeeklyHoliday\n\t\tweeklyHours\n\t\tworkDays\n\t\tweeklyHolidayDay\n\t\tpayDay\n\t\tpayMonthOffset\n\t\tbreakMinutes\n\t\thasContract\n\t\tcontractMonths\n\t\tprobationMonths\n\t\tovertimeClause\n\t\tisSimpleLabor\n\t\thasDepartureInsurance\n\t\tstartedAt\n\t\tendedAt\n\t}\n": types.GetMyWorkplacesDocument,
    "\n\tquery GetWorkLogs($input: WorkLogsInquiry!) {\n\t\tgetWorkLogs(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkLogFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkLogFields on WorkLog {\n\t\t_id\n\t\tworkplaceId\n\t\tworkDate\n\t\tworkStatus\n\t\tworkStartAt\n\t\tworkEndAt\n\t\tworkBreakMinutes\n\t\tworkDayType\n\t\tworkMemo\n\t\tworkSource\n\t\tworkHistory {\n\t\t\tworkDate\n\t\t\tworkStatus\n\t\t\tworkStartAt\n\t\t\tworkEndAt\n\t\t\tworkBreakMinutes\n\t\t\tchangedAt\n\t\t}\n\t\tupdatedAt\n\t}\n": types.GetWorkLogsDocument,
    "\n\tquery GetWorkLogSummary($input: WorkLogSummaryInput!) {\n\t\tgetWorkLogSummary(input: $input) {\n\t\t\tmonth\n\t\t\tworkedMinutes\n\t\t\tregularMinutes\n\t\t\tovertimeMinutes\n\t\t\tholidayMinutes\n\t\t\tnightMinutes\n\t\t\tworkedDays\n\t\t\tabsentDays\n\t\t\tpaidLeaveDays\n\t\t\temployerClosedDays\n\t\t\topenShifts\n\t\t\tneedsWorkplaceSize\n\t\t\tdays {\n\t\t\t\tdate\n\t\t\t\tregularMinutes\n\t\t\t\tovertimeMinutes\n\t\t\t\tholidayMinutes\n\t\t\t\tnightMinutes\n\t\t\t}\n\t\t}\n\t}\n": types.GetWorkLogSummaryDocument,
    "\n\tquery GetEvidences($input: EvidencesInquiry!) {\n\t\tgetEvidences(input: $input) {\n\t\t\tlist {\n\t\t\t\t...EvidenceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment EvidenceFields on Evidence {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseId\n\t\tevidenceType\n\t\tevidenceTitle\n\t\tevidenceDate\n\t\tevidenceMime\n\t\tevidenceSize\n\t\tcreatedAt\n\t\taiStatus\n\t\taiData {\n\t\t\t...EvidenceValues\n\t\t}\n\t\tconfirmedData {\n\t\t\t...EvidenceValues\n\t\t}\n\t}\n\tfragment EvidenceValues on EvidenceData {\n\t\tmonth\n\t\tgrossAmount\n\t\tnetAmount\n\t\twageType\n\t\twageAmount\n\t\tweeklyHours\n\t\tbreakMinutes\n\t\tpayDay\n\t\tstartedAt\n\t}\n": types.GetEvidencesDocument,
    "\n\tquery GetEvidenceUrl($evidenceId: String!) {\n\t\tgetEvidenceUrl(evidenceId: $evidenceId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n": types.GetEvidenceUrlDocument,
    "\n\tquery GetMyCases($input: MyCasesInquiry!) {\n\t\tgetMyCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseFields on Case {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseTypes\n\t\tcaseStatus\n\t\tcaseLanguage\n\t\tcasePeriodStart\n\t\tcasePeriodEnd\n\t\tcaseReportedAmount\n\t\tcasePayments {\n\t\t\tmonth\n\t\t\tamount\n\t\t}\n\t\tcaseSeverancePaid\n\t\tcaseDesc\n\t\tcaseCalcAmount\n\t\tcaseCalcVersion\n\t\tcaseExpireAt\n\t\tcaseSettledAmount\n\t\tfiledAt\n\t\tresolvedAt\n\t\tcreatedAt\n\t\tupdatedAt\n\t}\n": types.GetMyCasesDocument,
    "\n\tquery GetCase($caseId: String!) {\n\t\tgetCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n": types.GetCaseDocument,
    "\n\tquery GetCaseEvents($input: CaseEventsInquiry!) {\n\t\tgetCaseEvents(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tactorId\n\t\t\t\teventType\n\t\t\t\tfromStatus\n\t\t\t\ttoStatus\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": types.GetCaseEventsDocument,
    "\n\tquery GetWageCalculations($caseId: String!) {\n\t\tgetWageCalculations(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n\tfragment WageCalculationFields on WageCalculation {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tcalcAsOf\n\t\tcalcEngineVersion\n\t\tcreatedAt\n\t\tcalcScenarios {\n\t\t\tassumedSize\n\t\t\tassumptions\n\t\t\twarnings {\n\t\t\t\tcode\n\t\t\t\tdates\n\t\t\t}\n\t\t\titems {\n\t\t\t\ttype\n\t\t\t\tmonth\n\t\t\t\tamount\n\t\t\t\talternativeAmount\n\t\t\t\thourlyRate\n\t\t\t\tminutes\n\t\t\t\tmultiplier\n\t\t\t\tneedsReview\n\t\t\t\tsources {\n\t\t\t\t\ttitle\n\t\t\t\t\turl\n\t\t\t\t}\n\t\t\t}\n\t\t\tmonths {\n\t\t\t\tmonth\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t\tseverance {\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t}\n\t\t\ttotals {\n\t\t\t\tdue\n\t\t\t\tpaid\n\t\t\t\tdifference\n\t\t\t\tneedsReview\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t}\n\t}\n": types.GetWageCalculationsDocument,
    "\n\tquery GetPetitions($caseId: String!) {\n\t\tgetPetitions(caseId: $caseId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n\tfragment PetitionFields on Petition {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tpetitionStatus\n\t\tpetitionLanguage\n\t\tpetitionStory\n\t\tpetitionContentKo\n\t\tpetitionBackTranslation\n\t\tpetitionVersion\n\t\tconfirmedAt\n\t\tupdatedAt\n\t}\n": types.GetPetitionsDocument,
    "\n\tquery GetPetitionPdf($petitionId: String!) {\n\t\tgetPetitionPdf(petitionId: $petitionId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n": types.GetPetitionPdfDocument,
    "\n\tquery GetWageRules {\n\t\tgetWageRules {\n\t\t\t_id\n\t\t\teffectiveFrom\n\t\t\teffectiveTo\n\t\t\tminHourlyWage\n\t\t\tovertimeRate\n\t\t\tnightRate\n\t\t\tholidayRate\n\t\t\tholidayOver8Rate\n\t\t\tprobationMinRate\n\t\t\tlateInterestRate\n\t\t\tlimitationYears\n\t\t\truleSourceUrls\n\t\t\truleCheckedAt\n\t\t\truleUsedAt\n\t\t}\n\t}\n": types.GetWageRulesDocument,
    "\n\tquery GetNotices($input: NoticesInquiry!) {\n\t\tgetNotices(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnoticeCategory\n\t\t\t\tnoticeStatus\n\t\t\t\tnoticeLanguage\n\t\t\t\tnoticeTitle\n\t\t\t\tnoticeContent\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n": types.GetNoticesDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateMemberByAdmin($input: MemberUpdateByAdmin!) {\n\t\tupdateMemberByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tmemberStatus\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateMemberByAdmin($input: MemberUpdateByAdmin!) {\n\t\tupdateMemberByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tmemberStatus\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateNoticeByAdmin($input: NoticeInput!) {\n\t\tcreateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateNoticeByAdmin($input: NoticeInput!) {\n\t\tcreateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateNoticeByAdmin($input: NoticeUpdate!) {\n\t\tupdateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateNoticeByAdmin($input: NoticeUpdate!) {\n\t\tupdateNoticeByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveNoticeByAdmin($noticeId: String!) {\n\t\tremoveNoticeByAdmin(noticeId: $noticeId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveNoticeByAdmin($noticeId: String!) {\n\t\tremoveNoticeByAdmin(noticeId: $noticeId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateWageRuleByAdmin($input: WageRuleInput!) {\n\t\tcreateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateWageRuleByAdmin($input: WageRuleInput!) {\n\t\tcreateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateWageRuleByAdmin($input: WageRuleUpdate!) {\n\t\tupdateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateWageRuleByAdmin($input: WageRuleUpdate!) {\n\t\tupdateWageRuleByAdmin(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation VerifyAgentProfileByAdmin($input: AgentVerifyInput!) {\n\t\tverifyAgentProfileByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tagentStatus\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation VerifyAgentProfileByAdmin($input: AgentVerifyInput!) {\n\t\tverifyAgentProfileByAdmin(input: $input) {\n\t\t\t_id\n\t\t\tagentStatus\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CloseCaseByAdmin($caseId: String!) {\n\t\tcloseCaseByAdmin(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CloseCaseByAdmin($caseId: String!) {\n\t\tcloseCaseByAdmin(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateBoardArticleByAdmin($input: BoardArticleStatusInput!) {\n\t\tupdateBoardArticleByAdmin(input: $input) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateBoardArticleByAdmin($input: BoardArticleStatusInput!) {\n\t\tupdateBoardArticleByAdmin(input: $input) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveCommentByAdmin($commentId: String!) {\n\t\tremoveCommentByAdmin(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveCommentByAdmin($commentId: String!) {\n\t\tremoveCommentByAdmin(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetAllMembersByAdmin($input: MembersInquiry!) {\n\t\tgetAllMembersByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tmemberNick\n\t\t\t\tmemberType\n\t\t\t\tmemberStatus\n\t\t\t\tmemberLanguage\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetAllMembersByAdmin($input: MembersInquiry!) {\n\t\tgetAllMembersByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tmemberNick\n\t\t\t\tmemberType\n\t\t\t\tmemberStatus\n\t\t\t\tmemberLanguage\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetAllCasesByAdmin($input: AllCasesInquiry!) {\n\t\tgetAllCasesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseSummaryFields on CaseSummary {\n\t\t_id\n\t\tcaseStatus\n\t\tcaseTypes\n\t\tcaseRegion\n\t\tcaseIndustry\n\t\tcaseLanguage\n\t\tcaseAmountRange\n\t\tcasePeriodMonths\n\t\tmeLiked\n\t}\n"): (typeof documents)["\n\tquery GetAllCasesByAdmin($input: AllCasesInquiry!) {\n\t\tgetAllCasesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseSummaryFields on CaseSummary {\n\t\t_id\n\t\tcaseStatus\n\t\tcaseTypes\n\t\tcaseRegion\n\t\tcaseIndustry\n\t\tcaseLanguage\n\t\tcaseAmountRange\n\t\tcasePeriodMonths\n\t\tmeLiked\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetAllAgentProfilesByAdmin($input: AllAgentsInquiry!) {\n\t\tgetAllAgentProfilesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t\tagentLicenseNo\n\t\t\t\tagentStatusReason\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetAllAgentProfilesByAdmin($input: AllAgentsInquiry!) {\n\t\tgetAllAgentProfilesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t\tagentLicenseNo\n\t\t\t\tagentStatusReason\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetAllBoardArticlesByAdmin($input: AllBoardArticlesInquiry!) {\n\t\tgetAllBoardArticlesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetAllBoardArticlesByAdmin($input: AllBoardArticlesInquiry!) {\n\t\tgetAllBoardArticlesByAdmin(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetDashboardStatsByAdmin {\n\t\tgetDashboardStatsByAdmin {\n\t\t\tmembers\n\t\t\tnewMembers\n\t\t\twaitingAgents\n\t\t\topenCases\n\t\t\tactiveConsultations\n\t\t\tarticles\n\t\t\taiRequests\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetDashboardStatsByAdmin {\n\t\tgetDashboardStatsByAdmin {\n\t\t\tmembers\n\t\t\tnewMembers\n\t\t\twaitingAgents\n\t\t\topenCases\n\t\t\tactiveConsultations\n\t\t\tarticles\n\t\t\taiRequests\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateAgentProfile($input: AgentProfileInput!) {\n\t\tcreateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateAgentProfile($input: AgentProfileInput!) {\n\t\tcreateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateAgentProfile($input: AgentProfileUpdate!) {\n\t\tupdateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateAgentProfile($input: AgentProfileUpdate!) {\n\t\tupdateAgentProfile(input: $input) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation LikeTargetAgent($agentId: String!) {\n\t\tlikeTargetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation LikeTargetAgent($agentId: String!) {\n\t\tlikeTargetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation LikeTargetCase($caseId: String!) {\n\t\tlikeTargetCase(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation LikeTargetCase($caseId: String!) {\n\t\tlikeTargetCase(caseId: $caseId) {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation SubmitCase($caseId: String!) {\n\t\tsubmitCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation SubmitCase($caseId: String!) {\n\t\tsubmitCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation WithdrawCase($caseId: String!) {\n\t\twithdrawCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation WithdrawCase($caseId: String!) {\n\t\twithdrawCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RequestConsultation($input: ConsultationRequestInput!) {\n\t\trequestConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RequestConsultation($input: ConsultationRequestInput!) {\n\t\trequestConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ProposeConsultation($input: ConsultationProposalInput!) {\n\t\tproposeConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ProposeConsultation($input: ConsultationProposalInput!) {\n\t\tproposeConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation AcceptConsultation($input: ConsultationAcceptInput!) {\n\t\tacceptConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation AcceptConsultation($input: ConsultationAcceptInput!) {\n\t\tacceptConsultation(input: $input) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RejectConsultation($consultationId: String!) {\n\t\trejectConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RejectConsultation($consultationId: String!) {\n\t\trejectConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CancelConsultation($consultationId: String!) {\n\t\tcancelConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CancelConsultation($consultationId: String!) {\n\t\tcancelConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RevokeConsent($consultationId: String!) {\n\t\trevokeConsent(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RevokeConsent($consultationId: String!) {\n\t\trevokeConsent(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation FinishConsultation($consultationId: String!) {\n\t\tfinishConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation FinishConsultation($consultationId: String!) {\n\t\tfinishConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ReviewPetition($input: PetitionReviewInput!) {\n\t\treviewPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ReviewPetition($input: PetitionReviewInput!) {\n\t\treviewPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateMessage($input: MessageInput!) {\n\t\tcreateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateMessage($input: MessageInput!) {\n\t\tcreateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ReadMessages($consultationId: String!) {\n\t\treadMessages(consultationId: $consultationId)\n\t}\n"): (typeof documents)["\n\tmutation ReadMessages($consultationId: String!) {\n\t\treadMessages(consultationId: $consultationId)\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation TranslateMessage($input: MessageTranslateInput!) {\n\t\ttranslateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation TranslateMessage($input: MessageTranslateInput!) {\n\t\ttranslateMessage(input: $input) {\n\t\t\t...MessageFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetAgents($input: AgentsInquiry!) {\n\t\tgetAgents(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment AgentFields on AgentProfile {\n\t\t_id\n\t\tmemberId\n\t\tagentStatus\n\t\tagentType\n\t\tagentName\n\t\tagentOrganization\n\t\tagentLanguages\n\t\tagentRegions\n\t\tagentCaseTypes\n\t\tagentIntro\n\t\tagentLikes\n\t\tmeLiked\n\t\tagentVersion\n\t}\n"): (typeof documents)["\n\tquery GetAgents($input: AgentsInquiry!) {\n\t\tgetAgents(input: $input) {\n\t\t\tlist {\n\t\t\t\t...AgentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment AgentFields on AgentProfile {\n\t\t_id\n\t\tmemberId\n\t\tagentStatus\n\t\tagentType\n\t\tagentName\n\t\tagentOrganization\n\t\tagentLanguages\n\t\tagentRegions\n\t\tagentCaseTypes\n\t\tagentIntro\n\t\tagentLikes\n\t\tmeLiked\n\t\tagentVersion\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetAgent($agentId: String!) {\n\t\tgetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetAgent($agentId: String!) {\n\t\tgetAgent(agentId: $agentId) {\n\t\t\t...AgentFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetMyAgentProfile {\n\t\tgetMyAgentProfile {\n\t\t\t...AgentFields\n\t\t\tagentLicenseNo\n\t\t\tagentStatusReason\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetMyAgentProfile {\n\t\tgetMyAgentProfile {\n\t\t\t...AgentFields\n\t\t\tagentLicenseNo\n\t\t\tagentStatusReason\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetOpenCases($input: OpenCasesInquiry!) {\n\t\tgetOpenCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetOpenCases($input: OpenCasesInquiry!) {\n\t\tgetOpenCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseSummaryFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetMyConsultations($input: ConsultationsInquiry!) {\n\t\tgetMyConsultations(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ConsultationFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ConsultationFields on Consultation {\n\t\t_id\n\t\tcaseId\n\t\tagentId\n\t\trequestedBy\n\t\tconsultationStatus\n\t\tconsentScopes\n\t\tconsentGivenAt\n\t\tconsentRevokedAt\n\t\tconsultationMessage\n\t\tcreatedAt\n\t\tworkerNick\n\t\tagentName\n\t\tagentType\n\t\tunreadMessages\n\t\tcaseSummary {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetMyConsultations($input: ConsultationsInquiry!) {\n\t\tgetMyConsultations(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ConsultationFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ConsultationFields on Consultation {\n\t\t_id\n\t\tcaseId\n\t\tagentId\n\t\trequestedBy\n\t\tconsultationStatus\n\t\tconsentScopes\n\t\tconsentGivenAt\n\t\tconsentRevokedAt\n\t\tconsultationMessage\n\t\tcreatedAt\n\t\tworkerNick\n\t\tagentName\n\t\tagentType\n\t\tunreadMessages\n\t\tcaseSummary {\n\t\t\t...CaseSummaryFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetConsultation($consultationId: String!) {\n\t\tgetConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetConsultation($consultationId: String!) {\n\t\tgetConsultation(consultationId: $consultationId) {\n\t\t\t...ConsultationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetMessages($input: MessagesInquiry!) {\n\t\tgetMessages(input: $input) {\n\t\t\tlist {\n\t\t\t\t...MessageFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment MessageFields on ConsultationMessage {\n\t\t_id\n\t\tsenderId\n\t\tmessageContent\n\t\tmessageTranslations {\n\t\t\tlanguage\n\t\t\ttext\n\t\t}\n\t\treadAt\n\t\tcreatedAt\n\t}\n"): (typeof documents)["\n\tquery GetMessages($input: MessagesInquiry!) {\n\t\tgetMessages(input: $input) {\n\t\t\tlist {\n\t\t\t\t...MessageFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment MessageFields on ConsultationMessage {\n\t\t_id\n\t\tsenderId\n\t\tmessageContent\n\t\tmessageTranslations {\n\t\t\tlanguage\n\t\t\ttext\n\t\t}\n\t\treadAt\n\t\tcreatedAt\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateBoardArticle($input: BoardArticleInput!) {\n\t\tcreateBoardArticle(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateBoardArticle($input: BoardArticleInput!) {\n\t\tcreateBoardArticle(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateBoardArticle($input: BoardArticleUpdate!) {\n\t\tupdateBoardArticle(input: $input) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateBoardArticle($input: BoardArticleUpdate!) {\n\t\tupdateBoardArticle(input: $input) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveBoardArticle($articleId: String!) {\n\t\tremoveBoardArticle(articleId: $articleId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveBoardArticle($articleId: String!) {\n\t\tremoveBoardArticle(articleId: $articleId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation LikeTargetBoardArticle($articleId: String!) {\n\t\tlikeTargetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation LikeTargetBoardArticle($articleId: String!) {\n\t\tlikeTargetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateComment($input: CommentInput!) {\n\t\tcreateComment(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateComment($input: CommentInput!) {\n\t\tcreateComment(input: $input) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateComment($input: CommentUpdate!) {\n\t\tupdateComment(input: $input) {\n\t\t\t...CommentFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateComment($input: CommentUpdate!) {\n\t\tupdateComment(input: $input) {\n\t\t\t...CommentFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveComment($commentId: String!) {\n\t\tremoveComment(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveComment($commentId: String!) {\n\t\tremoveComment(commentId: $commentId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetBoardArticles($input: BoardArticlesInquiry!) {\n\t\tgetBoardArticles(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ArticleFields on BoardArticle {\n\t\t_id\n\t\tarticleCategory\n\t\tarticleStatus\n\t\tarticleLanguage\n\t\tarticleTitle\n\t\tarticleLikes\n\t\tarticleComments\n\t\tcreatedAt\n\t\tisMine\n\t\tmeLiked\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n\tfragment WriterFields on Writer {\n\t\tname\n\t\tmemberType\n\t\tagentId\n\t}\n"): (typeof documents)["\n\tquery GetBoardArticles($input: BoardArticlesInquiry!) {\n\t\tgetBoardArticles(input: $input) {\n\t\t\tlist {\n\t\t\t\t...ArticleFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment ArticleFields on BoardArticle {\n\t\t_id\n\t\tarticleCategory\n\t\tarticleStatus\n\t\tarticleLanguage\n\t\tarticleTitle\n\t\tarticleLikes\n\t\tarticleComments\n\t\tcreatedAt\n\t\tisMine\n\t\tmeLiked\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n\tfragment WriterFields on Writer {\n\t\tname\n\t\tmemberType\n\t\tagentId\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetBoardArticle($articleId: String!) {\n\t\tgetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetBoardArticle($articleId: String!) {\n\t\tgetBoardArticle(articleId: $articleId) {\n\t\t\t...ArticleFields\n\t\t\tarticleContent\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetComments($input: CommentsInquiry!) {\n\t\tgetComments(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CommentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CommentFields on Comment {\n\t\t_id\n\t\tcommentContent\n\t\tcreatedAt\n\t\tisMine\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetComments($input: CommentsInquiry!) {\n\t\tgetComments(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CommentFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CommentFields on Comment {\n\t\t_id\n\t\tcommentContent\n\t\tcreatedAt\n\t\tisMine\n\t\twriter {\n\t\t\t...WriterFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetPublicStats {\n\t\tgetPublicStats {\n\t\t\tminimum\n\t\t\tbyCaseType {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyRegion {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyIndustry {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetPublicStats {\n\t\tgetPublicStats {\n\t\t\tminimum\n\t\t\tbyCaseType {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyRegion {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t\tbyIndustry {\n\t\t\t\tkey\n\t\t\t\tworkers\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation Signup($input: MemberInput!) {\n\t\tsignup(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation Signup($input: MemberInput!) {\n\t\tsignup(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation Login($input: LoginInput!) {\n\t\tlogin(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation Login($input: LoginInput!) {\n\t\tlogin(input: $input) {\n\t\t\t_id\n\t\t\tmemberType\n\t\t\taccessToken\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation AgreePrivacyConsent($input: PrivacyConsentInput!) {\n\t\tagreePrivacyConsent(input: $input) {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation AgreePrivacyConsent($input: PrivacyConsentInput!) {\n\t\tagreePrivacyConsent(input: $input) {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation WithdrawPrivacyConsent($consentType: PrivacyConsentType!) {\n\t\twithdrawPrivacyConsent(consentType: $consentType) {\n\t\t\t_id\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation WithdrawPrivacyConsent($consentType: PrivacyConsentType!) {\n\t\twithdrawPrivacyConsent(consentType: $consentType) {\n\t\t\t_id\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateWorkplace($input: WorkplaceInput!) {\n\t\tcreateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateWorkplace($input: WorkplaceInput!) {\n\t\tcreateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateWorkplace($input: WorkplaceUpdate!) {\n\t\tupdateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateWorkplace($input: WorkplaceUpdate!) {\n\t\tupdateWorkplace(input: $input) {\n\t\t\t...WorkplaceFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveWorkplace($workplaceId: String!) {\n\t\tremoveWorkplace(workplaceId: $workplaceId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveWorkplace($workplaceId: String!) {\n\t\tremoveWorkplace(workplaceId: $workplaceId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ClockIn($workplaceId: String!) {\n\t\tclockIn(workplaceId: $workplaceId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ClockIn($workplaceId: String!) {\n\t\tclockIn(workplaceId: $workplaceId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ClockOut($workLogId: String!) {\n\t\tclockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ClockOut($workLogId: String!) {\n\t\tclockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UndoClockOut($workLogId: String!) {\n\t\tundoClockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UndoClockOut($workLogId: String!) {\n\t\tundoClockOut(workLogId: $workLogId) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateWorkLog($input: WorkLogInput!) {\n\t\tcreateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateWorkLog($input: WorkLogInput!) {\n\t\tcreateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateWorkLog($input: WorkLogUpdate!) {\n\t\tupdateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateWorkLog($input: WorkLogUpdate!) {\n\t\tupdateWorkLog(input: $input) {\n\t\t\t...WorkLogFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveWorkLog($workLogId: String!) {\n\t\tremoveWorkLog(workLogId: $workLogId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveWorkLog($workLogId: String!) {\n\t\tremoveWorkLog(workLogId: $workLogId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UploadEvidence($file: Upload!, $input: EvidenceInput!) {\n\t\tevidenceUploader(file: $file, input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UploadEvidence($file: Upload!, $input: EvidenceInput!) {\n\t\tevidenceUploader(file: $file, input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ExtractEvidence($evidenceId: String!) {\n\t\textractEvidence(evidenceId: $evidenceId) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ExtractEvidence($evidenceId: String!) {\n\t\textractEvidence(evidenceId: $evidenceId) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ConfirmEvidenceData($input: EvidenceDataConfirmInput!) {\n\t\tconfirmEvidenceData(input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ConfirmEvidenceData($input: EvidenceDataConfirmInput!) {\n\t\tconfirmEvidenceData(input: $input) {\n\t\t\t...EvidenceFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveEvidence($evidenceId: String!) {\n\t\tremoveEvidence(evidenceId: $evidenceId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveEvidence($evidenceId: String!) {\n\t\tremoveEvidence(evidenceId: $evidenceId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreateCase($input: CaseInput!) {\n\t\tcreateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreateCase($input: CaseInput!) {\n\t\tcreateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdateCase($input: CaseUpdate!) {\n\t\tupdateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdateCase($input: CaseUpdate!) {\n\t\tupdateCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation RemoveCase($caseId: String!) {\n\t\tremoveCase(caseId: $caseId) {\n\t\t\t_id\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation RemoveCase($caseId: String!) {\n\t\tremoveCase(caseId: $caseId) {\n\t\t\t_id\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CloseCase($caseId: String!) {\n\t\tcloseCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CloseCase($caseId: String!) {\n\t\tcloseCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation MarkCaseFiled($input: CaseFiledInput!) {\n\t\tmarkCaseFiled(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation MarkCaseFiled($input: CaseFiledInput!) {\n\t\tmarkCaseFiled(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ResolveCase($input: CaseResolveInput!) {\n\t\tresolveCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ResolveCase($input: CaseResolveInput!) {\n\t\tresolveCase(input: $input) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CalculateWage($caseId: String!) {\n\t\tcalculateWage(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CalculateWage($caseId: String!) {\n\t\tcalculateWage(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation CreatePetition($input: PetitionInput!) {\n\t\tcreatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation CreatePetition($input: PetitionInput!) {\n\t\tcreatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation UpdatePetition($input: PetitionUpdate!) {\n\t\tupdatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation UpdatePetition($input: PetitionUpdate!) {\n\t\tupdatePetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation TranslatePetition($petitionId: String!) {\n\t\ttranslatePetition(petitionId: $petitionId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation TranslatePetition($petitionId: String!) {\n\t\ttranslatePetition(petitionId: $petitionId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ConfirmPetition($input: PetitionConfirmInput!) {\n\t\tconfirmPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ConfirmPetition($input: PetitionConfirmInput!) {\n\t\tconfirmPetition(input: $input) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ReadNotification($notificationId: String!) {\n\t\treadNotification(notificationId: $notificationId) {\n\t\t\t_id\n\t\t\tnotificationStatus\n\t\t}\n\t}\n"): (typeof documents)["\n\tmutation ReadNotification($notificationId: String!) {\n\t\treadNotification(notificationId: $notificationId) {\n\t\t\t_id\n\t\t\tnotificationStatus\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tmutation ReadAllNotifications {\n\t\treadAllNotifications\n\t}\n"): (typeof documents)["\n\tmutation ReadAllNotifications {\n\t\treadAllNotifications\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetMyProfile {\n\t\tgetMyProfile {\n\t\t\t_id\n\t\t\tmemberNick\n\t\t\tmemberPhone\n\t\t\tmemberType\n\t\t\tmemberLanguage\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetMyProfile {\n\t\tgetMyProfile {\n\t\t\t_id\n\t\t\tmemberNick\n\t\t\tmemberPhone\n\t\t\tmemberType\n\t\t\tmemberLanguage\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetMyPrivacyConsents {\n\t\tgetMyPrivacyConsents {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetMyPrivacyConsents {\n\t\tgetMyPrivacyConsents {\n\t\t\t_id\n\t\t\tconsentType\n\t\t\tconsentVersion\n\t\t\tconsentAgreedAt\n\t\t\tconsentWithdrawnAt\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetUnreadNotificationCount {\n\t\tgetUnreadNotificationCount\n\t}\n"): (typeof documents)["\n\tquery GetUnreadNotificationCount {\n\t\tgetUnreadNotificationCount\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetNotifications($input: NotificationsInquiry!) {\n\t\tgetNotifications(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnotificationType\n\t\t\t\tnotificationStatus\n\t\t\t\tnotificationGroup\n\t\t\t\tnotificationRefId\n\t\t\t\tnotificationDate\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetNotifications($input: NotificationsInquiry!) {\n\t\tgetNotifications(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnotificationType\n\t\t\t\tnotificationStatus\n\t\t\t\tnotificationGroup\n\t\t\t\tnotificationRefId\n\t\t\t\tnotificationDate\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetMyWorkplaces($input: OrdinaryInquiry!) {\n\t\tgetMyWorkplaces(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkplaceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkplaceFields on Workplace {\n\t\t_id\n\t\tworkplaceName\n\t\tworkplaceAddress\n\t\tworkplaceRegion\n\t\tworkplaceIndustry\n\t\tworkplaceSize\n\t\tworkplaceExemptType\n\t\temployerName\n\t\temployerPhone\n\t\twageType\n\t\twageAmount\n\t\twageAllowances {\n\t\t\tname\n\t\t\tamount\n\t\t\tisOrdinary\n\t\t}\n\t\twageIncludesWeeklyHoliday\n\t\tweeklyHours\n\t\tworkDays\n\t\tweeklyHolidayDay\n\t\tpayDay\n\t\tpayMonthOffset\n\t\tbreakMinutes\n\t\thasContract\n\t\tcontractMonths\n\t\tprobationMonths\n\t\tovertimeClause\n\t\tisSimpleLabor\n\t\thasDepartureInsurance\n\t\tstartedAt\n\t\tendedAt\n\t}\n"): (typeof documents)["\n\tquery GetMyWorkplaces($input: OrdinaryInquiry!) {\n\t\tgetMyWorkplaces(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkplaceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkplaceFields on Workplace {\n\t\t_id\n\t\tworkplaceName\n\t\tworkplaceAddress\n\t\tworkplaceRegion\n\t\tworkplaceIndustry\n\t\tworkplaceSize\n\t\tworkplaceExemptType\n\t\temployerName\n\t\temployerPhone\n\t\twageType\n\t\twageAmount\n\t\twageAllowances {\n\t\t\tname\n\t\t\tamount\n\t\t\tisOrdinary\n\t\t}\n\t\twageIncludesWeeklyHoliday\n\t\tweeklyHours\n\t\tworkDays\n\t\tweeklyHolidayDay\n\t\tpayDay\n\t\tpayMonthOffset\n\t\tbreakMinutes\n\t\thasContract\n\t\tcontractMonths\n\t\tprobationMonths\n\t\tovertimeClause\n\t\tisSimpleLabor\n\t\thasDepartureInsurance\n\t\tstartedAt\n\t\tendedAt\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetWorkLogs($input: WorkLogsInquiry!) {\n\t\tgetWorkLogs(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkLogFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkLogFields on WorkLog {\n\t\t_id\n\t\tworkplaceId\n\t\tworkDate\n\t\tworkStatus\n\t\tworkStartAt\n\t\tworkEndAt\n\t\tworkBreakMinutes\n\t\tworkDayType\n\t\tworkMemo\n\t\tworkSource\n\t\tworkHistory {\n\t\t\tworkDate\n\t\t\tworkStatus\n\t\t\tworkStartAt\n\t\t\tworkEndAt\n\t\t\tworkBreakMinutes\n\t\t\tchangedAt\n\t\t}\n\t\tupdatedAt\n\t}\n"): (typeof documents)["\n\tquery GetWorkLogs($input: WorkLogsInquiry!) {\n\t\tgetWorkLogs(input: $input) {\n\t\t\tlist {\n\t\t\t\t...WorkLogFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment WorkLogFields on WorkLog {\n\t\t_id\n\t\tworkplaceId\n\t\tworkDate\n\t\tworkStatus\n\t\tworkStartAt\n\t\tworkEndAt\n\t\tworkBreakMinutes\n\t\tworkDayType\n\t\tworkMemo\n\t\tworkSource\n\t\tworkHistory {\n\t\t\tworkDate\n\t\t\tworkStatus\n\t\t\tworkStartAt\n\t\t\tworkEndAt\n\t\t\tworkBreakMinutes\n\t\t\tchangedAt\n\t\t}\n\t\tupdatedAt\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetWorkLogSummary($input: WorkLogSummaryInput!) {\n\t\tgetWorkLogSummary(input: $input) {\n\t\t\tmonth\n\t\t\tworkedMinutes\n\t\t\tregularMinutes\n\t\t\tovertimeMinutes\n\t\t\tholidayMinutes\n\t\t\tnightMinutes\n\t\t\tworkedDays\n\t\t\tabsentDays\n\t\t\tpaidLeaveDays\n\t\t\temployerClosedDays\n\t\t\topenShifts\n\t\t\tneedsWorkplaceSize\n\t\t\tdays {\n\t\t\t\tdate\n\t\t\t\tregularMinutes\n\t\t\t\tovertimeMinutes\n\t\t\t\tholidayMinutes\n\t\t\t\tnightMinutes\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetWorkLogSummary($input: WorkLogSummaryInput!) {\n\t\tgetWorkLogSummary(input: $input) {\n\t\t\tmonth\n\t\t\tworkedMinutes\n\t\t\tregularMinutes\n\t\t\tovertimeMinutes\n\t\t\tholidayMinutes\n\t\t\tnightMinutes\n\t\t\tworkedDays\n\t\t\tabsentDays\n\t\t\tpaidLeaveDays\n\t\t\temployerClosedDays\n\t\t\topenShifts\n\t\t\tneedsWorkplaceSize\n\t\t\tdays {\n\t\t\t\tdate\n\t\t\t\tregularMinutes\n\t\t\t\tovertimeMinutes\n\t\t\t\tholidayMinutes\n\t\t\t\tnightMinutes\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetEvidences($input: EvidencesInquiry!) {\n\t\tgetEvidences(input: $input) {\n\t\t\tlist {\n\t\t\t\t...EvidenceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment EvidenceFields on Evidence {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseId\n\t\tevidenceType\n\t\tevidenceTitle\n\t\tevidenceDate\n\t\tevidenceMime\n\t\tevidenceSize\n\t\tcreatedAt\n\t\taiStatus\n\t\taiData {\n\t\t\t...EvidenceValues\n\t\t}\n\t\tconfirmedData {\n\t\t\t...EvidenceValues\n\t\t}\n\t}\n\tfragment EvidenceValues on EvidenceData {\n\t\tmonth\n\t\tgrossAmount\n\t\tnetAmount\n\t\twageType\n\t\twageAmount\n\t\tweeklyHours\n\t\tbreakMinutes\n\t\tpayDay\n\t\tstartedAt\n\t}\n"): (typeof documents)["\n\tquery GetEvidences($input: EvidencesInquiry!) {\n\t\tgetEvidences(input: $input) {\n\t\t\tlist {\n\t\t\t\t...EvidenceFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment EvidenceFields on Evidence {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseId\n\t\tevidenceType\n\t\tevidenceTitle\n\t\tevidenceDate\n\t\tevidenceMime\n\t\tevidenceSize\n\t\tcreatedAt\n\t\taiStatus\n\t\taiData {\n\t\t\t...EvidenceValues\n\t\t}\n\t\tconfirmedData {\n\t\t\t...EvidenceValues\n\t\t}\n\t}\n\tfragment EvidenceValues on EvidenceData {\n\t\tmonth\n\t\tgrossAmount\n\t\tnetAmount\n\t\twageType\n\t\twageAmount\n\t\tweeklyHours\n\t\tbreakMinutes\n\t\tpayDay\n\t\tstartedAt\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetEvidenceUrl($evidenceId: String!) {\n\t\tgetEvidenceUrl(evidenceId: $evidenceId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetEvidenceUrl($evidenceId: String!) {\n\t\tgetEvidenceUrl(evidenceId: $evidenceId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetMyCases($input: MyCasesInquiry!) {\n\t\tgetMyCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseFields on Case {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseTypes\n\t\tcaseStatus\n\t\tcaseLanguage\n\t\tcasePeriodStart\n\t\tcasePeriodEnd\n\t\tcaseReportedAmount\n\t\tcasePayments {\n\t\t\tmonth\n\t\t\tamount\n\t\t}\n\t\tcaseSeverancePaid\n\t\tcaseDesc\n\t\tcaseCalcAmount\n\t\tcaseCalcVersion\n\t\tcaseExpireAt\n\t\tcaseSettledAmount\n\t\tfiledAt\n\t\tresolvedAt\n\t\tcreatedAt\n\t\tupdatedAt\n\t}\n"): (typeof documents)["\n\tquery GetMyCases($input: MyCasesInquiry!) {\n\t\tgetMyCases(input: $input) {\n\t\t\tlist {\n\t\t\t\t...CaseFields\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n\tfragment CaseFields on Case {\n\t\t_id\n\t\tworkplaceId\n\t\tcaseTypes\n\t\tcaseStatus\n\t\tcaseLanguage\n\t\tcasePeriodStart\n\t\tcasePeriodEnd\n\t\tcaseReportedAmount\n\t\tcasePayments {\n\t\t\tmonth\n\t\t\tamount\n\t\t}\n\t\tcaseSeverancePaid\n\t\tcaseDesc\n\t\tcaseCalcAmount\n\t\tcaseCalcVersion\n\t\tcaseExpireAt\n\t\tcaseSettledAmount\n\t\tfiledAt\n\t\tresolvedAt\n\t\tcreatedAt\n\t\tupdatedAt\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetCase($caseId: String!) {\n\t\tgetCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetCase($caseId: String!) {\n\t\tgetCase(caseId: $caseId) {\n\t\t\t...CaseFields\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetCaseEvents($input: CaseEventsInquiry!) {\n\t\tgetCaseEvents(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tactorId\n\t\t\t\teventType\n\t\t\t\tfromStatus\n\t\t\t\ttoStatus\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetCaseEvents($input: CaseEventsInquiry!) {\n\t\tgetCaseEvents(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tactorId\n\t\t\t\teventType\n\t\t\t\tfromStatus\n\t\t\t\ttoStatus\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetWageCalculations($caseId: String!) {\n\t\tgetWageCalculations(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n\tfragment WageCalculationFields on WageCalculation {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tcalcAsOf\n\t\tcalcEngineVersion\n\t\tcreatedAt\n\t\tcalcScenarios {\n\t\t\tassumedSize\n\t\t\tassumptions\n\t\t\twarnings {\n\t\t\t\tcode\n\t\t\t\tdates\n\t\t\t}\n\t\t\titems {\n\t\t\t\ttype\n\t\t\t\tmonth\n\t\t\t\tamount\n\t\t\t\talternativeAmount\n\t\t\t\thourlyRate\n\t\t\t\tminutes\n\t\t\t\tmultiplier\n\t\t\t\tneedsReview\n\t\t\t\tsources {\n\t\t\t\t\ttitle\n\t\t\t\t\turl\n\t\t\t\t}\n\t\t\t}\n\t\t\tmonths {\n\t\t\t\tmonth\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t\tseverance {\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t}\n\t\t\ttotals {\n\t\t\t\tdue\n\t\t\t\tpaid\n\t\t\t\tdifference\n\t\t\t\tneedsReview\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetWageCalculations($caseId: String!) {\n\t\tgetWageCalculations(caseId: $caseId) {\n\t\t\t...WageCalculationFields\n\t\t}\n\t}\n\tfragment WageCalculationFields on WageCalculation {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tcalcAsOf\n\t\tcalcEngineVersion\n\t\tcreatedAt\n\t\tcalcScenarios {\n\t\t\tassumedSize\n\t\t\tassumptions\n\t\t\twarnings {\n\t\t\t\tcode\n\t\t\t\tdates\n\t\t\t}\n\t\t\titems {\n\t\t\t\ttype\n\t\t\t\tmonth\n\t\t\t\tamount\n\t\t\t\talternativeAmount\n\t\t\t\thourlyRate\n\t\t\t\tminutes\n\t\t\t\tmultiplier\n\t\t\t\tneedsReview\n\t\t\t\tsources {\n\t\t\t\t\ttitle\n\t\t\t\t\turl\n\t\t\t\t}\n\t\t\t}\n\t\t\tmonths {\n\t\t\t\tmonth\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t\tseverance {\n\t\t\t\tdueAmount\n\t\t\t\tpaidAmount\n\t\t\t\tdifference\n\t\t\t\tdueAt\n\t\t\t\texpireAt\n\t\t\t\tisExpired\n\t\t\t}\n\t\t\ttotals {\n\t\t\t\tdue\n\t\t\t\tpaid\n\t\t\t\tdifference\n\t\t\t\tneedsReview\n\t\t\t\testimatedInterest\n\t\t\t}\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetPetitions($caseId: String!) {\n\t\tgetPetitions(caseId: $caseId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n\tfragment PetitionFields on Petition {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tpetitionStatus\n\t\tpetitionLanguage\n\t\tpetitionStory\n\t\tpetitionContentKo\n\t\tpetitionBackTranslation\n\t\tpetitionVersion\n\t\tconfirmedAt\n\t\tupdatedAt\n\t}\n"): (typeof documents)["\n\tquery GetPetitions($caseId: String!) {\n\t\tgetPetitions(caseId: $caseId) {\n\t\t\t...PetitionFields\n\t\t}\n\t}\n\tfragment PetitionFields on Petition {\n\t\t_id\n\t\tcaseId\n\t\tcalcVersion\n\t\tpetitionStatus\n\t\tpetitionLanguage\n\t\tpetitionStory\n\t\tpetitionContentKo\n\t\tpetitionBackTranslation\n\t\tpetitionVersion\n\t\tconfirmedAt\n\t\tupdatedAt\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetPetitionPdf($petitionId: String!) {\n\t\tgetPetitionPdf(petitionId: $petitionId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetPetitionPdf($petitionId: String!) {\n\t\tgetPetitionPdf(petitionId: $petitionId) {\n\t\t\turl\n\t\t\texpiresAt\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetWageRules {\n\t\tgetWageRules {\n\t\t\t_id\n\t\t\teffectiveFrom\n\t\t\teffectiveTo\n\t\t\tminHourlyWage\n\t\t\tovertimeRate\n\t\t\tnightRate\n\t\t\tholidayRate\n\t\t\tholidayOver8Rate\n\t\t\tprobationMinRate\n\t\t\tlateInterestRate\n\t\t\tlimitationYears\n\t\t\truleSourceUrls\n\t\t\truleCheckedAt\n\t\t\truleUsedAt\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetWageRules {\n\t\tgetWageRules {\n\t\t\t_id\n\t\t\teffectiveFrom\n\t\t\teffectiveTo\n\t\t\tminHourlyWage\n\t\t\tovertimeRate\n\t\t\tnightRate\n\t\t\tholidayRate\n\t\t\tholidayOver8Rate\n\t\t\tprobationMinRate\n\t\t\tlateInterestRate\n\t\t\tlimitationYears\n\t\t\truleSourceUrls\n\t\t\truleCheckedAt\n\t\t\truleUsedAt\n\t\t}\n\t}\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n\tquery GetNotices($input: NoticesInquiry!) {\n\t\tgetNotices(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnoticeCategory\n\t\t\t\tnoticeStatus\n\t\t\t\tnoticeLanguage\n\t\t\t\tnoticeTitle\n\t\t\t\tnoticeContent\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"): (typeof documents)["\n\tquery GetNotices($input: NoticesInquiry!) {\n\t\tgetNotices(input: $input) {\n\t\t\tlist {\n\t\t\t\t_id\n\t\t\t\tnoticeCategory\n\t\t\t\tnoticeStatus\n\t\t\t\tnoticeLanguage\n\t\t\t\tnoticeTitle\n\t\t\t\tnoticeContent\n\t\t\t\tcreatedAt\n\t\t\t}\n\t\t\tmetaCounter {\n\t\t\t\ttotal\n\t\t\t}\n\t\t}\n\t}\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;