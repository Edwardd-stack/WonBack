import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Icon } from '@/libs/components/icons';
import { Note } from '@/libs/components/ui';
import { SESSION_COOKIE } from '@/libs/session';

const FEATURES = [
	{ icon: 'calendar', key: 'f1' },
	{ icon: 'won', key: 'f2' },
	{ icon: 'file', key: 'f3' },
] as const;

const Home = async () => {
	if ((await cookies()).has(SESSION_COOKIE)) redirect('/my');
	const t = await getTranslations('landing');
	const common = await getTranslations('common');
	return (
		<Box
			sx={{
				maxWidth: 1080,
				mx: 'auto',
				px: 3,
				pt: { xs: 4, md: 10 },
				display: 'grid',
				gridTemplateColumns: { md: '1fr 1fr' },
				gap: { xs: 5, md: 8 },
			}}
		>
			<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
				<Typography variant="h1" sx={{ whiteSpace: 'pre-line', fontSize: { xs: 30, md: 44 }, lineHeight: 1.25 }}>
					{t('title')}
				</Typography>
				<Typography sx={{ color: 'text.secondary', fontSize: 17 }}>{t('text')}</Typography>
				<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, mt: 1 }}>
					<Button href="/account/join" variant="contained" sx={{ flex: '1 1 160px' }}>
						{t('start')}
					</Button>
					<Button href="/rules" variant="soft" sx={{ flex: '1 1 160px' }}>
						{t('rules')}
					</Button>
					<Button href="/agents" variant="soft" sx={{ flex: '1 1 160px' }}>
						{t('agents')}
					</Button>
					<Button href="/community" variant="soft" sx={{ flex: '1 1 160px' }}>
						{t('community')}
					</Button>
				</Box>
			</Box>
			<Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
				{FEATURES.map(({ icon, key }) => (
					<Box key={key} sx={{ display: 'flex', gap: 2 }}>
						<Box sx={{ color: 'primary.light', pt: 0.25 }}>
							<Icon name={icon} size={26} />
						</Box>
						<Box>
							<Typography variant="h2">{t(`${key}Title`)}</Typography>
							<Typography sx={{ color: 'text.secondary', fontSize: 15 }}>{t(`${key}Text`)}</Typography>
						</Box>
					</Box>
				))}
				<Note>
					{t('scope')} {common('notAdvice')}
				</Note>
			</Box>
		</Box>
	);
};

export default Home;
