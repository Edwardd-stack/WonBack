'use client';
import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { CREATE_AGENT_PROFILE, UPDATE_AGENT_PROFILE } from '@/apollo/agent/mutation';
import { GET_MY_AGENT_PROFILE } from '@/apollo/agent/query';
import type { AgentType, CaseType, GetMyAgentProfileQuery, Language, Region } from '@/gql/graphql';
import { Field, MultiChoice, SelectField } from '@/libs/components/fields';
import { ErrorNote, Note, Page, Section } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';

export const ProfileForm = ({
	profile,
	onDone,
}: {
	profile: GetMyAgentProfileQuery['getMyAgentProfile'] | null;
	onDone: () => void;
}) => {
	const t = useTranslations('agents');
	const common = useTranslations('common');
	const lang = useTranslations('lang');
	const region = useTranslations('region');
	const cases = useTranslations('cases');
	const [agentType, setType] = useState<AgentType>(profile?.agentType ?? 'LABOR_ATTORNEY');
	const [agentName, setName] = useState(profile?.agentName ?? '');
	const [agentOrganization, setOrganization] = useState(profile?.agentOrganization ?? '');
	const [agentLicenseNo, setLicense] = useState(profile?.agentLicenseNo ?? '');
	const [agentLanguages, setLanguages] = useState<Language[]>(profile?.agentLanguages ?? ['KO']);
	const [agentRegions, setRegions] = useState<Region[]>(profile?.agentRegions ?? []);
	const [agentCaseTypes, setCaseTypes] = useState<CaseType[]>(profile?.agentCaseTypes ?? []);
	const [agentIntro, setIntro] = useState(profile?.agentIntro ?? '');
	const options = { refetchQueries: [GET_MY_AGENT_PROFILE], awaitRefetchQueries: true };
	const [create, creating] = useMutation(CREATE_AGENT_PROFILE, options);
	const [update, updating] = useMutation(UPDATE_AGENT_PROFILE, options);

	const texts = [agentName, agentOrganization, agentLicenseNo, agentIntro];
	const isReady =
		texts.every((text) => text.trim()) &&
		[agentLanguages, agentRegions, agentCaseTypes].every((choices) => choices.length > 0);
	const save = async () => {
		const input = {
			agentType,
			agentName,
			agentOrganization,
			agentLicenseNo,
			agentLanguages,
			agentRegions,
			agentCaseTypes,
			agentIntro,
		};
		await (profile ? update({ variables: { input } }) : create({ variables: { input } }));
		onDone();
	};
	return (
		<Page title={t(profile ? 'editProfile' : 'newProfile')}>
			<Section sx={{ pt: 1, gap: 2.5 }}>
				<Note icon="check">{t('verifyNote')}</Note>
				<SelectField
					label={t('type')}
					value={agentType}
					onChange={setType}
					options={enumValues.agentType.map((value) => ({ value, label: t(`types.${value}`) }))}
				/>
				<Field label={t('name')} value={agentName} onChange={setName} slotProps={{ htmlInput: { maxLength: 50 } }} />
				<Field
					label={t('organization')}
					value={agentOrganization}
					onChange={setOrganization}
					slotProps={{ htmlInput: { maxLength: 100 } }}
				/>
				<Field
					label={t('license')}
					value={agentLicenseNo}
					onChange={setLicense}
					helperText={t('licenseHelp')}
					slotProps={{ htmlInput: { maxLength: 50 } }}
				/>
				<MultiChoice
					label={t('languages')}
					columns={3}
					value={agentLanguages}
					onChange={setLanguages}
					options={enumValues.language.map((value) => ({ value, label: lang(value) }))}
				/>
				<MultiChoice
					label={t('regions')}
					columns={3}
					value={agentRegions}
					onChange={setRegions}
					options={enumValues.region.map((value) => ({ value, label: region(value) }))}
				/>
				<MultiChoice
					label={t('caseTypes')}
					columns={2}
					value={agentCaseTypes}
					onChange={setCaseTypes}
					options={enumValues.caseType.map((value) => ({ value, label: cases(`type.${value}`) }))}
				/>
				<Field
					label={t('intro')}
					multiline
					minRows={4}
					value={agentIntro}
					onChange={setIntro}
					slotProps={{ htmlInput: { maxLength: 1000 } }}
				/>
				<ErrorNote error={creating.error ?? updating.error} />
				<Box sx={{ display: 'flex', gap: 1.25 }}>
					{profile && (
						<Button variant="soft" onClick={onDone} sx={{ flex: 1 }}>
							{common('cancel')}
						</Button>
					)}
					<Button
						variant="contained"
						disabled={!isReady || creating.loading || updating.loading}
						onClick={() => void save().catch(() => undefined)}
						sx={{ flex: 2 }}
					>
						{t(profile ? 'saveChanges' : 'askVerify')}
					</Button>
				</Box>
			</Section>
		</Page>
	);
};
