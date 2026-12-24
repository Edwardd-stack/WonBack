'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import type { PrivacyConsentType } from '@/gql/graphql';

export const CONSENT_KEYS = { SERVICE: 'service', AI_OVERSEAS_TRANSFER: 'ai' } as const;

/** Opens the whole text, to read before agreeing. */
export const ConsentText = ({ type }: { type: PrivacyConsentType }) => {
	const t = useTranslations('consent');
	const join = useTranslations('join');
	const common = useTranslations('common');
	const [isOpen, setOpen] = useState(false);
	const key = CONSENT_KEYS[type];
	return (
		<>
			<Button size="small" variant="text" onClick={() => setOpen(true)} sx={{ alignSelf: 'flex-start', ml: 3 }}>
				{join('read')}
			</Button>
			<Dialog open={isOpen} onClose={() => setOpen(false)}>
				<DialogTitle sx={{ fontWeight: 700 }}>{t(`${key}Title`)}</DialogTitle>
				<DialogContent sx={{ whiteSpace: 'pre-line' }}>{t(`${key}Text`)}</DialogContent>
				<DialogActions>
					<Button size="small" onClick={() => setOpen(false)}>
						{common('close')}
					</Button>
				</DialogActions>
			</Dialog>
		</>
	);
};
