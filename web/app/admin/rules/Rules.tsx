'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { CREATE_WAGE_RULE, UPDATE_WAGE_RULE } from '@/apollo/admin/mutation';
import { GET_WAGE_RULES } from '@/apollo/user/query';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Field, NumberField } from '@/libs/components/fields';
import { ErrorNote, Loading, Note, Page, Row, Section, Tag } from '@/libs/components/ui';
import { formatDate } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';
import { useToday } from '@/libs/hooks/useToday';
import { PERCENTS, type Rule, type RuleForm, toRuleForm, toRuleInput } from './rule-form';

const RuleDialog = ({ rule, isNew, onClose }: { rule: Rule; isNew: boolean; onClose: () => void }) => {
	const t = useTranslations('admin');
	const common = useTranslations('common');
	const place = useTranslations('workplace');
	const today = useToday();
	const [form, setForm] = useState<RuleForm>(() => toRuleForm(rule, isNew, today));
	const options = { refetchQueries: [GET_WAGE_RULES] };
	const [create, creating] = useMutation(CREATE_WAGE_RULE, options);
	const [update, updating] = useMutation(UPDATE_WAGE_RULE, options);
	const bind = (key: keyof RuleForm) => ({
		label: t(`rule.${key}`),
		value: form[key],
		onChange: (value: string) => setForm({ ...form, [key]: value }),
	});
	const save = async () => {
		const input = toRuleInput(form);
		await (isNew ? create({ variables: { input } }) : update({ variables: { input: { _id: rule._id, ...input } } }));
		onClose();
	};
	return (
		<ConfirmDialog
			isOpen
			text={t(isNew ? 'newRule' : 'editRule')}
			action={common('save')}
			isBusy={creating.loading || updating.loading || Object.values(form).some((value) => !value.trim())}
			onClose={onClose}
			onConfirm={() => void save().catch(() => undefined)}
		>
			<Field {...bind('effectiveFrom')} type="date" />
			<NumberField {...bind('minHourlyWage')} unit={place('won')} />
			<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5, alignItems: 'end' }}>
				{PERCENTS.map((key) => (
					<Field key={key} {...bind(key)} type="number" unit="%" slotProps={{ htmlInput: { min: 0, step: 'any' } }} />
				))}
			</Box>
			<NumberField {...bind('limitationYears')} maxLength={2} />
			<Field {...bind('ruleSourceUrls')} multiline minRows={3} helperText={t('sourcesHelp')} />
			<Field {...bind('ruleCheckedAt')} type="date" />
			<ErrorNote error={creating.error ?? updating.error} />
		</ConfirmDialog>
	);
};

export const Rules = () => {
	const t = useTranslations('admin');
	const nav = useTranslations('nav');
	const common = useTranslations('common');
	const { won } = useFormat();
	const [open, setOpen] = useState<{ rule: Rule; isNew: boolean } | null>(null);
	const { data, error, refetch } = useQuery(GET_WAGE_RULES);
	const rules = data?.getWageRules.toReversed();
	return (
		<Page title={nav('rules')}>
			<Section sx={{ pt: 1 }}>
				<Note>{t('ruleNote')}</Note>
				<ErrorNote error={error} onRetry={refetch} />
				{!rules && !error && <Loading />}
				{rules?.[0] && (
					<Button variant="contained" onClick={() => setOpen({ rule: rules[0], isNew: true })}>
						{t('newRule')}
					</Button>
				)}
			</Section>
			{rules?.map((rule) => (
				<Section
					key={rule._id}
					divided
					title={formatDate(rule.effectiveFrom)}
					action={
						rule.ruleUsedAt ? (
							<Tag icon="lock">{t('used')}</Tag>
						) : (
							<Button size="small" variant="text" onClick={() => setOpen({ rule, isNew: false })}>
								{common('edit')}
							</Button>
						)
					}
				>
					<Row label={t('rule.minHourlyWage')}>{won(rule.minHourlyWage)}</Row>
					<Row label={t('rule.ruleCheckedAt')}>{formatDate(rule.ruleCheckedAt)}</Row>
					<Row label={t('rule.ruleSourceUrls')}>{common('count', { n: rule.ruleSourceUrls.length })}</Row>
				</Section>
			))}
			{open && <RuleDialog {...open} onClose={() => setOpen(null)} />}
		</Page>
	);
};
