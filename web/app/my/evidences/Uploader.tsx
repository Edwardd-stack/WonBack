'use client';
import { useRef, useState, type FormEvent } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { upload } from '@/apollo/client';
import { UPLOAD_EVIDENCE } from '@/apollo/user/mutation';
import { GET_EVIDENCES } from '@/apollo/user/query';
import type { EvidenceType } from '@/gql/graphql';
import { Check, Field, SelectField } from '@/libs/components/fields';
import { Icon } from '@/libs/components/icons';
import { ErrorNote, Note } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';
import { FILE_TYPES, formatBytes, MAX_FILE_BYTES } from '@/libs/files';
import { useToday } from '@/libs/hooks/useToday';

/** A file cannot be sent before the worker confirms that the ID numbers in it are hidden. */
export const Uploader = ({ workplaceId, caseId }: { workplaceId: string; caseId?: string }) => {
	const t = useTranslations('evidence');
	const client = useApolloClient();
	const today = useToday();
	const input = useRef<HTMLInputElement>(null);
	const [file, setFile] = useState<File | null>(null);
	const [evidenceType, setType] = useState<EvidenceType>('PAYSLIP');
	const [title, setTitle] = useState('');
	const [evidenceDate, setDate] = useState('');
	const [isMasked, setMasked] = useState(false);
	const [isBusy, setBusy] = useState(false);
	const [error, setError] = useState<unknown>(null);

	const choose = (next: File | undefined) => {
		if (!next) return;
		setFile(next);
		setTitle(next.name.replace(/\.[^.]+$/, '').slice(0, 100));
		// Every file is checked on its own.
		setMasked(false);
		setError(null);
	};
	const isTooBig = file !== null && file.size > MAX_FILE_BYTES;

	const send = async () => {
		if (!file) return;
		setBusy(true);
		setError(null);
		try {
			await upload(UPLOAD_EVIDENCE, {
				file,
				input: {
					workplaceId,
					caseId,
					evidenceType,
					evidenceTitle: title.trim(),
					evidenceDate: evidenceDate || null,
					evidenceMaskConfirmed: isMasked,
				},
			});
			await client.refetchQueries({ include: [GET_EVIDENCES] });
			setFile(null);
			if (input.current) input.current.value = '';
		} catch (err) {
			setError(err);
		} finally {
			setBusy(false);
		}
	};
	const submit = (event: FormEvent) => {
		event.preventDefault();
		void send();
	};

	return (
		<Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
			{caseId && <Note icon="won">{t('forCase')}</Note>}
			<input
				ref={input}
				type="file"
				hidden
				accept={FILE_TYPES}
				aria-label={t('choose')}
				onChange={({ target }) => choose(target.files?.[0])}
			/>
			{file && (
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						gap: 1.5,
						p: 2,
						borderRadius: 1,
						bgcolor: 'surface.soft',
						minWidth: 0,
					}}
				>
					<Icon name="file" />
					<Box sx={{ minWidth: 0 }}>
						<Typography noWrap sx={{ fontWeight: 700 }}>
							{file.name}
						</Typography>
						<Typography variant="body2" sx={{ color: 'text.secondary' }}>
							{t('chosen', { size: formatBytes(file.size) })}
						</Typography>
					</Box>
				</Box>
			)}
			<Button variant={file ? 'soft' : 'contained'} onClick={() => input.current?.click()}>
				{t(file ? 'other' : 'choose')}
			</Button>
			{isTooBig && (
				<Alert severity="error" variant="outlined">
					{t('tooBig')}
				</Alert>
			)}
			{file && !isTooBig && (
				<>
					<SelectField
						label={t('type')}
						value={evidenceType}
						onChange={setType}
						options={enumValues.evidenceType.map((value) => ({ value, label: t(`types.${value}`) }))}
					/>
					<Field
						label={t('name')}
						required
						value={title}
						onChange={setTitle}
						slotProps={{ htmlInput: { maxLength: 100 } }}
					/>
					<Field
						label={t('date')}
						type="date"
						value={evidenceDate}
						onChange={setDate}
						slotProps={{ htmlInput: { max: today } }}
					/>
					<Check checked={isMasked} onChange={setMasked} label={t('mask')} help={t('maskHelp')} />
					<ErrorNote error={error} />
					<Button type="submit" variant="contained" disabled={!isMasked || !title.trim() || isBusy}>
						{t('upload')}
					</Button>
					{!isMasked && (
						<Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
							{t('needMask')}
						</Typography>
					)}
				</>
			)}
		</Box>
	);
};
