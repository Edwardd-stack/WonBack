import { registerEnumType } from '@nestjs/graphql';

export enum Language {
	KO = 'KO',
	EN = 'EN',
	UZ = 'UZ',
	RU = 'RU',
	VI = 'VI',
}
registerEnumType(Language, { name: 'Language' });

export enum Region {
	SEOUL = 'SEOUL',
	BUSAN = 'BUSAN',
	DAEGU = 'DAEGU',
	INCHEON = 'INCHEON',
	GWANGJU = 'GWANGJU',
	DAEJEON = 'DAEJEON',
	ULSAN = 'ULSAN',
	SEJONG = 'SEJONG',
	GYEONGGI = 'GYEONGGI',
	GANGWON = 'GANGWON',
	CHUNGBUK = 'CHUNGBUK',
	CHUNGNAM = 'CHUNGNAM',
	JEONBUK = 'JEONBUK',
	JEONNAM = 'JEONNAM',
	GYEONGBUK = 'GYEONGBUK',
	GYEONGNAM = 'GYEONGNAM',
	JEJU = 'JEJU',
}
registerEnumType(Region, { name: 'Region' });

export enum Direction {
	ASC = 1,
	DESC = -1,
}
registerEnumType(Direction, { name: 'Direction' });

export enum Message {
	SOMETHING_WENT_WRONG = 'Something went wrong!',
	NO_DATA_FOUND = 'No data found!',
	UPLOAD_FAILED = 'Upload failed!',
	USED_MEMBER_NICK_OR_PHONE = 'Already used member nick or phone!',
	WRONG_PASSWORD = 'Wrong password, please try again!',
	WRONG_NICK_OR_PASSWORD = 'Wrong member nick or password!',
	BLOCKED_USER = 'You have been blocked!',
	NOT_AUTHENTICATED = 'You are not authenticated, please login first!',
	ONLY_SPECIFIC_ROLES_ALLOWED = 'Allowed only for members with specific roles!',
	OUTDATED_CONSENT_VERSION = 'This consent text is out of date, please read the current one!',
	WRONG_WORK_PERIOD = 'The last working day cannot be before the first one!',
	SIZE_CHANGE_DATE_REQUIRED = 'Please send workplaceSize together with the date it applies from!',
	WRONG_SIZE_CHANGE_DATE = 'The size change date must be within the work period and not in the future!',
	CHANGED_MEANWHILE = 'The data was changed meanwhile, please reload and try again!',
	OUT_OF_WORK_PERIOD = 'This day is outside the work period of this workplace!',
	ALREADY_CLOCKED_IN = 'You are already clocked in, please clock out first!',
	ALREADY_CLOCKED_OUT = 'You have already clocked out of this shift!',
	WRONG_SHIFT_LENGTH = 'A shift must be between 1 minute and 24 hours. If you forgot to clock out, please enter the end time by hand!',
	SHIFT_IS_OPEN = 'You are still clocked in at this workplace, please clock out first!',
	SHIFT_TIMES_REQUIRED = 'Please enter when the shift started and ended!',
	NO_SHIFT_TIMES_ALLOWED = 'A day without work cannot have shift times or a break!',
	WRONG_WORK_DATE = 'workDate must be the Korean day the shift starts on!',
	FUTURE_WORK_TIME = 'Work in the future cannot be recorded!',
	WRONG_BREAK = 'The break must be shorter than the shift!',
	DAY_ALREADY_RECORDED = 'This day already has a different record, please correct that one!',
	OVERLAPPING_SHIFT = 'This shift overlaps with another one!',
	MASK_CONFIRMATION_REQUIRED = 'Please hide ID numbers in the document and confirm it!',
	PROVIDE_ALLOWED_DOCUMENT = 'Please provide a jpg, png or pdf file!',
	USED_EVIDENCE_FILE = 'You have already uploaded this file!',
	LINK_EXPIRED = 'This link is not valid any more, please open the document again!',
	EVIDENCE_IS_FILED = 'This document belongs to a filed case and cannot be removed from it!',
	WRONG_EVIDENCE_CASE = 'The case must be in progress and about the same workplace!',
	WRONG_CASE_PERIOD = 'The period must consist of whole, finished months within your work period!',
	WRONG_PAYMENT_MONTH = 'A payment must be for a month within the period of the case!',
	WRONG_CASE_STATUS = 'This is not possible in the current status of the case!',
	WRONG_FILED_DATE = 'The filing date cannot be in the future!',
	CASE_IS_FILED = 'A filed or finished case cannot be changed!',
	WORKPLACE_HAS_CASE = 'This workplace has a case in progress, please finish it first!',
	USED_RULE_DATE = 'There is already a rule from this day!',
	RULE_IS_USED = 'This rule was used in a calculation and cannot be changed. Please add a new one!',
	WRONG_CHECK_DATE = 'The check date cannot be in the future!',
	NOT_ALLOWED_REQUEST = 'Not Allowed Request!',
	PROVIDE_ALLOWED_FORMAT = 'Please provide jpg, jpeg or png format images!',
}
