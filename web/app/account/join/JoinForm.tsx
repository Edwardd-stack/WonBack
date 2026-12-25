'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client/react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { AGREE_PRIVACY_CONSENT, LOGIN, SIGN_UP } from '@/apollo/user/mutation';
import type { Language, LoginInput, MemberType } from '@/gql/graphql';
import { ConsentText } from '@/libs/components/ConsentText';
import { Check, Choice, Field } from '@/libs/components/fields';
import { ErrorNote, Note, Page, Section } from '@/libs/components/ui';
import { CONSENT_VERSION } from '@/libs/consent';
import { DEMO_PASSWORD, type DemoAccount } from '@/libs/demo';
import { homeOf } from '@/libs/hooks/useRole';

export const JoinForm = ({
	startsWithLogin,
	next,
	demoAccounts,
	isPublicDemo,
}: {
	startsWithLogin: boolean;
	next: string;
	demoAccounts: DemoAccount[];
	isPublicDemo: boolean;
}) => {
	const t = useTranslations('join');
	const common = useTranslations('common');
	const language = useLocale().toUpperCase() as Language;
	const router = useRouter();

	const [isLogin, setIsLogin] = useState(startsWithLogin);
	const [memberNick, setNick] = useState('');
	const [memberPhone, setPhone] = useState('');
	const [memberPassword, setPassword] = useState('');
	const [memberType, setType] = useState<MemberType>('USER');
	const [isAdult, setAdult] = useState(false);
	const [agreesService, setAgreesService] = useState(false);
	const [agreesAi, setAgreesAi] = useState(false);
	const [isBusy, setBusy] = useState(false);
	const [error, setError] = useState<unknown>(null);

	const [signup] = useMutation(SIGN_UP);
	const [login] = useMutation(LOGIN);
	const [agree] = useMutation(AGREE_PRIVACY_CONSENT);

	const enter = (path: string) => {
		router.replace(path);
		// The header is drawn on the server and has to see the new cookie.
		router.refresh();
	};

	const enterAs = async (input: LoginInput) => {
		const { data } = await login({ variables: { input } });
		enter(next === '/my' ? homeOf(data?.login.memberType) : next);
	};
	const enterDemo = async (nick: string) => {
		setBusy(true);
		setError(null);
		await enterAs({ memberNick: nick, memberPassword: DEMO_PASSWORD }).catch((err: unknown) => {
			setError(err);
			setBusy(false);
		});
	};

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setBusy(true);
		setError(null);
		try {
			if (isLogin) {
				await enterAs({ memberNick, memberPassword });
				return;
			}
			await signup({
				variables: {
					input: {
						memberNick,
						memberPhone,
						memberPassword,
						memberType,
						memberLanguage: language,
						memberAdultConfirmed: isAdult,
					},
				},
			});
		} catch (err) {
			setError(err);
			setBusy(false);
			return;
		}
		const consent = { consentVersion: CONSENT_VERSION, consentLanguage: language };
		try {
			await agree({ variables: { input: { ...consent, consentType: 'SERVICE' } } });
			if (agreesAi) await agree({ variables: { input: { ...consent, consentType: 'AI_OVERSEAS_TRANSFER' } } });
			enter(memberType === 'AGENT' ? homeOf(memberType) : next);
		} catch {
			// The account exists already. What could not be saved is shown on the account page.
			enter('/my/account');
		}
	};

	const switchMode = () => {
		setIsLogin(!isLogin);
		setError(null);
	};

	return (
		<Page>
			<Section sx={{ pt: { xs: 2, md: 0 } }}>
				<Typography variant="h1" sx={{ whiteSpace: 'pre-line' }}>
					{t(isLogin ? 'loginTitle' : 'signupTitle')}
				</Typography>
				{!isLogin && <Typography sx={{ color: 'text.secondary' }}>{t('signupText')}</Typography>}
				{!isLogin && isPublicDemo && <Note>{t('demoSignup')}</Note>}
			</Section>
			{demoAccounts.length > 0 && (
				<Section title={t('demo')} sx={{ pt: 0 }}>
					<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
						{demoAccounts.map(({ role, memberNick: nick }) => (
							<Button
								key={role}
								variant="soft"
								size="small"
								disabled={isBusy}
								onClick={() => void enterDemo(nick)}
								sx={{ flex: 1 }}
							>
								{t(`demoRole.${role}`)}
							</Button>
						))}
					</Box>
				</Section>
			)}
			<Box component="form" onSubmit={(event) => void submit(event)}>
				<Section sx={{ pt: 0, gap: 2.5 }}>
					{!isLogin && (
						<Choice
							label={t('kind')}
							value={memberType}
							onChange={setType}
							options={[
								{ value: 'USER', label: t('kindUser') },
								{ value: 'AGENT', label: t('kindAgent') },
							]}
						/>
					)}
					<Field
						label={t('nick')}
						name="username"
						autoComplete="username"
						required
						value={memberNick}
						onChange={setNick}
						helperText={isLogin ? undefined : t('nickHelp')}
					/>
					{!isLogin && (
						<Field
							label={t('phone')}
							type="tel"
							autoComplete="tel"
							placeholder="010-0000-0000"
							required
							value={memberPhone}
							onChange={setPhone}
						/>
					)}
					<Field
						label={t('password')}
						type="password"
						name="password"
						autoComplete={isLogin ? 'current-password' : 'new-password'}
						required
						value={memberPassword}
						onChange={setPassword}
						helperText={isLogin ? undefined : t('passwordHelp')}
					/>
				</Section>
				{!isLogin && (
					<>
						<Section divided title={common('required')} sx={{ gap: 2 }}>
							<Check checked={isAdult} onChange={setAdult} label={t('adult')} />
							<Check checked={agreesService} onChange={setAgreesService} label={t('service')} help={t('serviceHelp')} />
							<ConsentText type="SERVICE" />
						</Section>
						<Section divided title={common('optional')} sx={{ gap: 2 }}>
							<Check checked={agreesAi} onChange={setAgreesAi} label={t('ai')} help={t('aiHelp')} />
							<ConsentText type="AI_OVERSEAS_TRANSFER" />
						</Section>
					</>
				)}
				<Section sx={{ pt: 1 }}>
					<ErrorNote error={error} />
					<Button type="submit" variant="contained" disabled={isBusy || (!isLogin && !(isAdult && agreesService))}>
						{t(isLogin ? 'login' : 'signup')}
					</Button>
					{!isLogin && !(isAdult && agreesService) && (
						<Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
							{t('needRequired')}
						</Typography>
					)}
					<Box sx={{ textAlign: 'center' }}>
						<Box component="span" sx={{ color: 'text.secondary', fontSize: 15 }}>
							{t(isLogin ? 'noAccount' : 'haveAccount')}
						</Box>
						<Button size="small" variant="text" onClick={switchMode}>
							{t(isLogin ? 'signup' : 'login')}
						</Button>
					</Box>
				</Section>
			</Box>
		</Page>
	);
};
