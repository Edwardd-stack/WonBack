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
	NOT_ALLOWED_REQUEST = 'Not Allowed Request!',
	PROVIDE_ALLOWED_FORMAT = 'Please provide jpg, jpeg or png format images!',
}
