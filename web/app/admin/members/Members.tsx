'use client';
import { useDeferredValue, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { UPDATE_MEMBER_BY_ADMIN } from '@/apollo/admin/mutation';
import { GET_ALL_MEMBERS } from '@/apollo/admin/query';
import { GET_MY_PROFILE } from '@/apollo/user/query';
import type { GetAllMembersByAdminQuery, MemberStatus, MemberType } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Field } from '@/libs/components/fields';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, Loading, Page, Section, Tag } from '@/libs/components/ui';
import { formatDate, toKstDate } from '@/libs/date';

type Member = GetAllMembersByAdminQuery['getAllMembersByAdmin']['list'][number];

const TYPES: MemberType[] = ['USER', 'AGENT', 'ADMIN'];
const STATUSES: MemberStatus[] = ['ACTIVE', 'BLOCK', 'DELETE'];

export const Members = () => {
	const t = useTranslations('admin');
	const lang = useTranslations('lang');
	const nav = useTranslations('nav');
	const [text, setText] = useState('');
	const [memberType, setType] = useState<MemberType>();
	const [memberStatus, setStatus] = useState<MemberStatus>();
	const [page, setPage] = useState(1);
	const [asked, setAsked] = useState<Member | null>(null);
	const search = { memberType, memberStatus, text: useDeferredValue(text.trim()) || undefined };
	const { data, previousData, error, refetch } = useQuery(GET_ALL_MEMBERS, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search } },
	});
	const me = useQuery(GET_MY_PROFILE, { fetchPolicy: 'cache-first' }).data?.getMyProfile._id;
	const [update, updating] = useMutation(UPDATE_MEMBER_BY_ADMIN);
	const found = (data ?? previousData)?.getAllMembersByAdmin;
	const next: MemberStatus = asked?.memberStatus === 'ACTIVE' ? 'BLOCK' : 'ACTIVE';

	return (
		<Page title={nav('members')}>
			<Section sx={{ pt: 1 }}>
				<Field
					label={t('searchNick')}
					type="search"
					value={text}
					onChange={(value) => {
						setText(value);
						setPage(1);
					}}
				/>
				<Box sx={{ display: 'flex', gap: 1.5 }}>
					<Filter
						label={t('memberType')}
						value={memberType}
						onChange={(value) => {
							setType(value);
							setPage(1);
						}}
						options={TYPES.map((value) => ({ value, label: t(`type.${value}`) }))}
					/>
					<Filter
						label={t('status')}
						value={memberStatus}
						onChange={(value) => {
							setStatus(value);
							setPage(1);
						}}
						options={STATUSES.map((value) => ({ value, label: t(`memberStatus.${value}`) }))}
					/>
				</Box>
			</Section>
			<Section divided title={found && t('total', { n: found.metaCounter[0]?.total ?? 0 })}>
				<ErrorNote error={error} onRetry={refetch} />
				{!found && !error && <Loading />}
				<Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
					{found?.list.map((member) => (
						<Box
							component="li"
							key={member._id}
							sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5, borderBottom: 1, borderColor: 'divider' }}
						>
							<Box sx={{ flex: 1, minWidth: 0 }}>
								<Box sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{member.memberNick}</Box>
								<Box sx={{ fontSize: 14, color: 'text.secondary' }}>
									{[
										t(`type.${member.memberType}`),
										lang(member.memberLanguage),
										formatDate(toKstDate(member.createdAt)),
									].join(' · ')}
								</Box>
							</Box>
							{member.memberStatus !== 'ACTIVE' && <Tag>{t(`memberStatus.${member.memberStatus}`)}</Tag>}
							{member._id !== me && (
								<Button size="small" variant="text" onClick={() => setAsked(member)}>
									{t(member.memberStatus === 'ACTIVE' ? 'block' : 'activate')}
								</Button>
							)}
						</Box>
					))}
				</Box>
				<Pager page={page} total={found?.metaCounter[0]?.total ?? 0} onChange={setPage} />
			</Section>
			<ConfirmDialog
				isOpen={asked !== null}
				text={t(next === 'BLOCK' ? 'blockAsk' : 'activateAsk', { nick: asked?.memberNick ?? '' })}
				action={t(next === 'BLOCK' ? 'block' : 'activate')}
				isBusy={updating.loading}
				onClose={() => setAsked(null)}
				onConfirm={() =>
					void update({ variables: { input: { _id: asked?._id ?? '', memberStatus: next } } })
						.then(() => setAsked(null))
						.catch(() => undefined)
				}
			>
				<ErrorNote error={updating.error} />
			</ConfirmDialog>
		</Page>
	);
};
