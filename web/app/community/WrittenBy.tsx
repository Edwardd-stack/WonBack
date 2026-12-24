'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import type { WriterFieldsFragment } from '@/gql/graphql';
import { formatDate, toKstDate } from '@/libs/date';

/** Tells a verified specialist and the service itself from other members. */
export const WrittenBy = ({
	writer,
	createdAt,
	hasLink,
}: {
	writer: WriterFieldsFragment;
	createdAt: string;
	/** Not within something that is a link already. */
	hasLink?: boolean;
}) => {
	const t = useTranslations('community');
	const { name, memberType, agentId } = writer;
	return (
		<Box component="span" sx={{ fontSize: 14, color: 'text.secondary' }}>
			{hasLink && agentId ? (
				<Box component={Link} href={`/agents/${agentId}`} sx={{ color: 'primary.light', fontWeight: 700 }}>
					{name}
				</Box>
			) : (
				name
			)}
			{memberType !== 'USER' && ` (${t(`by.${memberType}`)})`} · {formatDate(toKstDate(createdAt))}
		</Box>
	);
};
