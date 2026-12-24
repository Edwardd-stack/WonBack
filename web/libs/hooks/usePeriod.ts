import { useTranslations } from 'next-intl';
import { monthOf } from '../date';
import { useFormat } from './useFormat';

/** `2026년 11월`, or `2026년 10월 – 2026년 11월`. */
export const usePeriod = () => {
	const t = useTranslations('cases');
	const { month } = useFormat();
	return ({ casePeriodStart, casePeriodEnd }: { casePeriodStart: string; casePeriodEnd: string }) => {
		const [from, to] = [monthOf(casePeriodStart), monthOf(casePeriodEnd)];
		return from === to ? month(from) : t('period', { from: month(from), to: month(to) });
	};
};
