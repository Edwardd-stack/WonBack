'use client';
import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import { CALCULATE_WAGE, UPDATE_CASE } from '@/apollo/user/mutation';
import { GET_CASE, GET_CASE_EVENTS, GET_WAGE_CALCULATIONS } from '@/apollo/user/query';
import type { CaseFieldsFragment } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { NumberField } from '@/libs/components/fields';
import { ErrorNote } from '@/libs/components/ui';
import { monthOf, monthsBetween } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';

/** The amounts that were received. Saving them calculates the result again. */
export const PaymentDialog = ({ found, onClose }: { found: CaseFieldsFragment; onClose: () => void }) => {
	const t = useTranslations('cases');
	const result = useTranslations('result');
	const place = useTranslations('workplace');
	const { month: monthName } = useFormat();
	const [payments, setPayments] = useState<Record<string, string>>(() =>
		Object.fromEntries(found.casePayments.map(({ month, amount }) => [month, String(amount)])),
	);
	const [severance, setSeverance] = useState(String(found.caseSeverancePaid ?? ''));
	const [update, updating] = useMutation(UPDATE_CASE);
	const [calculate, calculating] = useMutation(CALCULATE_WAGE, {
		refetchQueries: [GET_CASE, GET_WAGE_CALCULATIONS, GET_CASE_EVENTS],
		awaitRefetchQueries: true,
	});
	const hasSeverance = found.caseTypes.includes('SEVERANCE');

	const save = async () => {
		const casePayments = Object.entries(payments).flatMap(([month, amount]) =>
			amount ? [{ month, amount: Number(amount) }] : [],
		);
		const caseSeverancePaid = severance ? Number(severance) : null;
		await update({ variables: { input: { _id: found._id, casePayments, caseSeverancePaid } } });
		await calculate({ variables: { caseId: found._id } });
		onClose();
	};

	return (
		<ConfirmDialog
			isOpen
			text={t('received')}
			action={result('recalculate')}
			isBusy={updating.loading || calculating.loading}
			onClose={onClose}
			onConfirm={() => void save().catch(() => undefined)}
		>
			{monthsBetween(monthOf(found.casePeriodStart), monthOf(found.casePeriodEnd)).map((month) => (
				<NumberField
					key={month}
					label={monthName(month)}
					unit={place('won')}
					value={payments[month] ?? ''}
					onChange={(value) => setPayments({ ...payments, [month]: value })}
				/>
			))}
			{hasSeverance && (
				<NumberField label={t('severancePaid')} unit={place('won')} value={severance} onChange={setSeverance} />
			)}
			<ErrorNote error={updating.error ?? calculating.error} />
		</ConfirmDialog>
	);
};
