'use client';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { BoardArticleInput } from '@/gql/graphql';
import { Field, SelectField } from '@/libs/components/fields';
import { ErrorNote, Note, Section } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';
import { useRole } from '@/libs/hooks/useRole';

/** For a new article and for a correction. */
export const ArticleForm = ({
	start,
	isBusy,
	error,
	onSave,
	onCancel,
}: {
	start?: BoardArticleInput;
	isBusy: boolean;
	error: unknown;
	onSave: (input: BoardArticleInput) => void;
	onCancel?: () => void;
}) => {
	const t = useTranslations('community');
	const admin = useTranslations('admin');
	const lang = useTranslations('lang');
	const common = useTranslations('common');
	const isAdmin = useRole() === 'ADMIN';
	const locale = useLocale().toUpperCase() as BoardArticleInput['articleLanguage'];
	const [input, setInput] = useState<BoardArticleInput>(
		start ?? { articleCategory: 'QUESTION', articleLanguage: locale, articleTitle: '', articleContent: '' },
	);
	const set = (fields: Partial<BoardArticleInput>) => setInput({ ...input, ...fields });
	const categories = enumValues.articleCategory.filter((value) => isAdmin || value === 'QUESTION' || value === 'FREE');
	return (
		<Section sx={{ pt: 1, gap: 2.5 }}>
			<Note icon="lock">{t('publicNote')}</Note>
			<Box sx={{ display: 'flex', gap: 1.5 }}>
				<SelectField
					label={admin('category')}
					value={input.articleCategory}
					onChange={(articleCategory) => set({ articleCategory })}
					options={categories.map((value) => ({ value, label: t(`category.${value}`) }))}
				/>
				<SelectField
					label={admin('language')}
					value={input.articleLanguage}
					onChange={(articleLanguage) => set({ articleLanguage })}
					options={enumValues.language.map((value) => ({ value, label: lang(value) }))}
				/>
			</Box>
			<Field
				label={admin('noticeTitle')}
				value={input.articleTitle}
				onChange={(articleTitle) => set({ articleTitle })}
				slotProps={{ htmlInput: { maxLength: 100 } }}
			/>
			<Field
				label={admin('content')}
				multiline
				minRows={8}
				value={input.articleContent}
				onChange={(articleContent) => set({ articleContent })}
				slotProps={{ htmlInput: { maxLength: 5000 } }}
			/>
			<ErrorNote error={error} />
			<Box sx={{ display: 'flex', gap: 1.25 }}>
				{onCancel && (
					<Button variant="soft" onClick={onCancel} sx={{ flex: 1 }}>
						{common('cancel')}
					</Button>
				)}
				<Button
					variant="contained"
					disabled={isBusy || !input.articleTitle.trim() || !input.articleContent.trim()}
					onClick={() => onSave(input)}
					sx={{ flex: 2 }}
				>
					{common('save')}
				</Button>
			</Box>
		</Section>
	);
};
