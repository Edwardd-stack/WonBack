import { useLocale, useTranslations } from 'next-intl';
import { formatDate, type MonthString } from '../date';

export const groupDigits = (value: number) => Math.round(value).toLocaleString('en-US');

/** Numbers and dates look the same on the server and in every browser, also where it lacks Uzbek texts. */
export const useFormat = () => {
	const t = useTranslations('common');
	const names = useTranslations('monthName');
	const locale = useLocale();
	const monthName = (index: number) => names(String(index) as '1');

	return {
		won: (amount: number) => t('won', { amount: groupDigits(amount) }),
		/** 264 → `4시간 24분` */
		duration: (minutes: number) => {
			const h = Math.floor(minutes / 60);
			const m = Math.round(minutes % 60);
			return [h > 0 || m === 0 ? t('hours', { h }) : '', m > 0 ? t('minutes', { m }) : ''].filter(Boolean).join(' ');
		},
		date: formatDate,
		month: (month: MonthString) => {
			const [y, m] = month.split('-').map(Number);
			return t('month', { y: String(y), m, name: monthName(m) });
		},
		monthShort: (month: MonthString) => {
			const m = Number(month.slice(5));
			const name = monthName(m);
			return t('monthShort', { m, name: locale === 'uz' ? name[0].toUpperCase() + name.slice(1) : name });
		},
	};
};
