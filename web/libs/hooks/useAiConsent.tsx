'use client';
import { useState } from 'react';
import { useApolloClient, useMutation } from '@apollo/client/react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import { AGREE_PRIVACY_CONSENT } from '@/apollo/user/mutation';
import { GET_MY_PRIVACY_CONSENTS } from '@/apollo/user/query';
import type { Language } from '@/gql/graphql';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorNote } from '../components/ui';
import { CONSENT_VERSION } from '../consent';

const consentType = 'AI_OVERSEAS_TRANSFER';

/**
 * Runs an action that uses the AI, and asks for the consent first when there is none.
 * The API checks it again: this only makes sure that the text is read at the right moment.
 */
export const useAiConsent = () => {
	const t = useTranslations('ai');
	const texts = useTranslations('consent');
	const consentLanguage = useLocale().toUpperCase() as Language;
	const client = useApolloClient();
	const [waiting, setWaiting] = useState<(() => void) | null>(null);
	const [agree, { loading, error }] = useMutation(AGREE_PRIVACY_CONSENT, { refetchQueries: [GET_MY_PRIVACY_CONSENTS] });

	const withConsent = async (action: () => void) => {
		const { data } = await client.query({ query: GET_MY_PRIVACY_CONSENTS, fetchPolicy: 'network-only' });
		const isGiven = data?.getMyPrivacyConsents.some(
			(consent) =>
				consent.consentType === consentType &&
				consent.consentVersion === CONSENT_VERSION &&
				!consent.consentWithdrawnAt,
		);
		if (isGiven) action();
		else setWaiting(() => action);
	};
	const accept = async () => {
		await agree({ variables: { input: { consentType, consentVersion: CONSENT_VERSION, consentLanguage } } });
		setWaiting(null);
		waiting?.();
	};

	const consentDialog = (
		<ConfirmDialog
			isOpen={waiting !== null}
			text={t('consentTitle')}
			action={t('agree')}
			isBusy={loading}
			onClose={() => setWaiting(null)}
			onConfirm={() => void accept().catch(() => undefined)}
		>
			<Box sx={{ whiteSpace: 'pre-line', fontSize: 15 }}>{texts('aiText')}</Box>
			<ErrorNote error={error} />
		</ConfirmDialog>
	);
	return { withConsent, consentDialog };
};
