'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { CREATE_NOTICE, REMOVE_NOTICE, UPDATE_NOTICE } from '@/apollo/admin/mutation';
import { GET_NOTICES } from '@/apollo/user/query';
import type { GetNoticesQuery, Language, NoticeCategory, NoticeStatus } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Check, Field, SelectField } from '@/libs/components/fields';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, Loading, Page, Section, Tag } from '@/libs/components/ui';

type Notice = GetNoticesQuery['getNotices']['list'][number];

const CATEGORIES: NoticeCategory[] = ['NOTICE', 'FAQ', 'TERMS'];
/** The languages of the website. */
const LANGUAGES: Language[] = ['KO', 'EN', 'UZ'];

const NoticeDialog = ({ notice, onClose }: { notice: Notice | null; onClose: () => void }) => {
	const t = useTranslations('admin');
	const lang = useTranslations('lang');
	const common = useTranslations('common');
	const [noticeCategory, setCategory] = useState<NoticeCategory>(notice?.noticeCategory ?? 'NOTICE');
	const [noticeLanguage, setLanguage] = useState<Language>(notice?.noticeLanguage ?? 'KO');
	const [noticeTitle, setTitle] = useState(notice?.noticeTitle ?? '');
	const [noticeContent, setContent] = useState(notice?.noticeContent ?? '');
	const [isShown, setShown] = useState(notice?.noticeStatus === 'ACTIVE');
	const options = { refetchQueries: [GET_NOTICES] };
	const [create, creating] = useMutation(CREATE_NOTICE, options);
	const [update, updating] = useMutation(UPDATE_NOTICE, options);

	const save = async () => {
		const noticeStatus: NoticeStatus = isShown ? 'ACTIVE' : 'HOLD';
		const input = { noticeCategory, noticeLanguage, noticeTitle, noticeContent, noticeStatus };
		await (notice ? update({ variables: { input: { _id: notice._id, ...input } } }) : create({ variables: { input } }));
		onClose();
	};
	return (
		<ConfirmDialog
			isOpen
			text={t(notice ? 'editNotice' : 'newNotice')}
			action={common('save')}
			isBusy={creating.loading || updating.loading || !noticeTitle.trim() || !noticeContent.trim()}
			onClose={onClose}
			onConfirm={() => void save().catch(() => undefined)}
		>
			<Box sx={{ display: 'flex', gap: 1.5 }}>
				<SelectField
					label={t('category')}
					value={noticeCategory}
					onChange={setCategory}
					options={CATEGORIES.map((value) => ({ value, label: t(`categories.${value}`) }))}
				/>
				<SelectField
					label={t('language')}
					value={noticeLanguage}
					onChange={setLanguage}
					options={LANGUAGES.map((value) => ({ value, label: lang(value) }))}
				/>
			</Box>
			<Field
				label={t('noticeTitle')}
				value={noticeTitle}
				onChange={setTitle}
				slotProps={{ htmlInput: { maxLength: 100 } }}
			/>
			<Field
				label={t('content')}
				multiline
				minRows={5}
				value={noticeContent}
				onChange={setContent}
				slotProps={{ htmlInput: { maxLength: 5000 } }}
			/>
			<Check checked={isShown} onChange={setShown} label={t('show')} help={t('showHelp')} />
			<ErrorNote error={creating.error ?? updating.error} />
		</ConfirmDialog>
	);
};

export const Notices = () => {
	const t = useTranslations('admin');
	const nav = useTranslations('nav');
	const lang = useTranslations('lang');
	const common = useTranslations('common');
	const [noticeCategory, setCategory] = useState<NoticeCategory>();
	const [noticeLanguage, setLanguage] = useState<Language>();
	const [page, setPage] = useState(1);
	const [edited, setEdited] = useState<Notice | 'new' | null>(null);
	const [removed, setRemoved] = useState<Notice | null>(null);
	const { data, previousData, error, refetch } = useQuery(GET_NOTICES, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search: { noticeCategory, noticeLanguage } } },
	});
	const [remove, removing] = useMutation(REMOVE_NOTICE, { refetchQueries: [GET_NOTICES] });
	const found = (data ?? previousData)?.getNotices;

	return (
		<Page title={nav('notices')}>
			<Section sx={{ pt: 1 }}>
				<Box sx={{ display: 'flex', gap: 1.5 }}>
					<Filter
						label={t('category')}
						value={noticeCategory}
						onChange={(value) => {
							setCategory(value);
							setPage(1);
						}}
						options={CATEGORIES.map((value) => ({ value, label: t(`categories.${value}`) }))}
					/>
					<Filter
						label={t('language')}
						value={noticeLanguage}
						onChange={(value) => {
							setLanguage(value);
							setPage(1);
						}}
						options={LANGUAGES.map((value) => ({ value, label: lang(value) }))}
					/>
				</Box>
				<Button variant="contained" onClick={() => setEdited('new')}>
					{t('newNotice')}
				</Button>
			</Section>
			<Section divided>
				<ErrorNote error={error} onRetry={refetch} />
				{!found && !error && <Loading />}
				{found?.list.map((notice) => (
					<Box
						component="article"
						key={notice._id}
						sx={{ bgcolor: 'surface.soft', borderRadius: 1, p: 2, display: 'grid', gap: 0.5 }}
					>
						<Box sx={{ fontWeight: 700 }}>{notice.noticeTitle}</Box>
						<Box sx={{ fontSize: 14, color: 'text.secondary' }}>
							{t(`categories.${notice.noticeCategory}`)} · {lang(notice.noticeLanguage)}
						</Box>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
							<Tag>{t(notice.noticeStatus === 'ACTIVE' ? 'shown' : 'hidden')}</Tag>
							<Box sx={{ flex: 1 }} />
							<Button size="small" variant="text" onClick={() => setEdited(notice)}>
								{common('edit')}
							</Button>
							<Button size="small" variant="text" onClick={() => setRemoved(notice)}>
								{common('remove')}
							</Button>
						</Box>
					</Box>
				))}
				<Pager page={page} total={found?.metaCounter[0]?.total ?? 0} onChange={setPage} />
			</Section>
			{edited && (
				<NoticeDialog
					key={edited === 'new' ? 'new' : edited._id}
					notice={edited === 'new' ? null : edited}
					onClose={() => setEdited(null)}
				/>
			)}
			<ConfirmDialog
				isOpen={removed !== null}
				text={t('removeNotice', { title: removed?.noticeTitle ?? '' })}
				action={common('remove')}
				isBusy={removing.loading}
				onClose={() => setRemoved(null)}
				onConfirm={() =>
					void remove({ variables: { noticeId: removed?._id ?? '' } })
						.then(() => setRemoved(null))
						.catch(() => undefined)
				}
			>
				<ErrorNote error={removing.error} />
			</ConfirmDialog>
		</Page>
	);
};
