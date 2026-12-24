'use client';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { GET_EVIDENCES } from '@/apollo/user/query';
import { NumberField } from '@/libs/components/fields';
import type { MonthString } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';

export type Payments = Record<MonthString, string>;

/** What was received for each month. A payslip that the worker has checked offers its amount. */
export const PaymentFields = ({
	workplaceId,
	months,
	value,
	onChange,
}: {
	workplaceId: string;
	months: MonthString[];
	value: Payments;
	onChange: (value: Payments) => void;
}) => {
	const t = useTranslations('ai');
	const place = useTranslations('workplace');
	const { month: monthName, won } = useFormat();
	const { data } = useQuery(GET_EVIDENCES, {
		variables: {
			input: { page: 1, limit: 50, direction: 'DESC', search: { workplaceId, evidenceType: 'PAYSLIP' } },
		},
	});
	const amountOf = (month: MonthString) =>
		data?.getEvidences.list.find(({ confirmedData }) => confirmedData?.month === month)?.confirmedData?.grossAmount;

	return months.map((month) => {
		const amount = amountOf(month);
		const isOffered = typeof amount === 'number' && String(amount) !== value[month];
		return (
			<Box key={month}>
				<NumberField
					label={monthName(month)}
					unit={place('won')}
					value={value[month] ?? ''}
					onChange={(text) => onChange({ ...value, [month]: text })}
				/>
				{isOffered && (
					<Button size="small" variant="text" onClick={() => onChange({ ...value, [month]: String(amount) })}>
						{t('usePayslip', { amount: won(amount) })}
					</Button>
				)}
			</Box>
		);
	});
};
