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
