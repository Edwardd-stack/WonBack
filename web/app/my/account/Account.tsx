'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { AGREE_PRIVACY_CONSENT, WITHDRAW_PRIVACY_CONSENT } from '@/apollo/user/mutation';
import { GET_MY_PRIVACY_CONSENTS, GET_MY_PROFILE } from '@/apollo/user/query';
import type { Language, PrivacyConsentType } from '@/gql/graphql';
import { CONSENT_KEYS, ConsentText } from '@/libs/components/ConsentText';
import { ErrorNote, LinkCard, Loading, Page, Row, Section } from '@/libs/components/ui';
import { CONSENT_VERSION } from '@/libs/consent';
import { toKstDate } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';

const TYPES: PrivacyConsentType[] = ['SERVICE', 'AI_OVERSEAS_TRANSFER'];

const Consents = () => {
	const t = useTranslations('consent');
	const { date } = useFormat();
	const consentLanguage = useLocale().toUpperCase() as Language;
	const { data, error, refetch } = useQuery(GET_MY_PRIVACY_CONSENTS);
	const options = { refetchQueries: [GET_MY_PRIVACY_CONSENTS], awaitRefetchQueries: true };
	const [agree, agreeing] = useMutation(AGREE_PRIVACY_CONSENT, options);
	const [withdraw, withdrawing] = useMutation(WITHDRAW_PRIVACY_CONSENT, options);

	if (error) return <ErrorNote error={error} onRetry={refetch} />;
	if (!data) return <Loading />;
	const isBusy = agreeing.loading || withdrawing.loading;
	return (
		<>
			<ErrorNote error={agreeing.error ?? withdrawing.error} />
			{TYPES.map((consentType) => {
				const given = data.getMyPrivacyConsents.find(
					(consent) =>
						consent.consentType === consentType &&
						consent.consentVersion === CONSENT_VERSION &&
						!consent.consentWithdrawnAt,
				);
				const change = () =>
					given
						? withdraw({ variables: { consentType } })
						: agree({ variables: { input: { consentType, consentVersion: CONSENT_VERSION, consentLanguage } } });
				return (
					<Box key={consentType} sx={{ bgcolor: 'surface.soft', borderRadius: 1, p: 2 }}>
						<Typography variant="h3">{t(`${CONSENT_KEYS[consentType]}Title`)}</Typography>
						<Typography variant="body2" sx={{ color: 'text.secondary' }}>
							{given ? t('agreed', { date: date(toKstDate(given.consentAgreedAt)) }) : t('notAgreed')}
						</Typography>
						<Box sx={{ display: 'flex', alignItems: 'center', ml: -5 }}>
							<ConsentText type={consentType} />
							<Button
								size="small"
								variant="text"
								disabled={isBusy}
								onClick={() => void change().catch(() => undefined)}
							>
								{t(given ? 'withdraw' : 'agree')}
							</Button>
						</Box>
					</Box>
				);
			})}
		</>
	);
};

export const Account = () => {
	const t = useTranslations('account');
	const nav = useTranslations('nav');
	const join = useTranslations('join');
	const router = useRouter();
	const client = useApolloClient();
	const { data } = useQuery(GET_MY_PROFILE);
	const [isLeaving, setLeaving] = useState(false);
	const profile = data?.getMyProfile;

	const logout = async () => {
		setLeaving(true);
		await fetch('/api/logout', { method: 'POST' });
		client.stop();
		// A full load, so that nothing of this member stays in the memory of the page.
		window.location.assign('/');
	};

	return (
		<Page title={t('title')}>
			{profile && (
				<Section sx={{ pt: 1 }}>
					<Row label={join('nick')}>{profile.memberNick}</Row>
					<Row label={join('phone')}>{profile.memberPhone?.replace(/^(\d{3})(\d+)(\d{4})$/, '$1-$2-$3')}</Row>
				</Section>
			)}
			<Section divided>
				{profile?.memberType === 'USER' && (
					<LinkCard href="/my/workplaces" icon="building" title={t('workplaces')} text={t('workplacesText')} />
				)}
				<LinkCard href="/community" icon="people" title={nav('community')} text={t('communityText')} />
				<LinkCard href="/rules" icon="won" title={nav('rules')} />
				<LinkCard href="/cs" icon="info" title={nav('cs')} />
			</Section>
			<Section divided title={t('consents')}>
				<Consents />
			</Section>
			<Section divided>
				<Button variant="soft" disabled={isLeaving} onClick={() => void logout().catch(() => router.refresh())}>
					{nav('logout')}
				</Button>
			</Section>
		</Page>
	);
};
