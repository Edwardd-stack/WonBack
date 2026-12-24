'use client';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

export const ConfirmDialog = ({
	isOpen,
	text,
	action,
	isBusy,
	children,
	onClose,
	onConfirm,
}: {
	isOpen: boolean;
	text: ReactNode;
	action: string;
	isBusy?: boolean;
	children?: ReactNode;
	onClose: () => void;
	onConfirm: () => void;
}) => {
	const t = useTranslations('common');
	return (
		<Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="xs">
			<DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 3 }}>
				<Box sx={{ fontWeight: 700 }}>{text}</Box>
				{children}
			</DialogContent>
			<DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
				<Button size="small" variant="soft" onClick={onClose}>
					{t('cancel')}
				</Button>
				<Button size="small" variant="contained" disabled={isBusy} onClick={onConfirm}>
					{action}
				</Button>
			</DialogActions>
		</Dialog>
	);
};
