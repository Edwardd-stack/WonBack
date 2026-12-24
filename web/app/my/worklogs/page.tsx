import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { WorkLogs } from './WorkLogs';

export const generateMetadata = async (): Promise<Metadata> => ({
	title: (await getTranslations('nav'))('workLogs'),
});

const pick = (value: string | string[] | undefined, pattern: RegExp) =>
	typeof value === 'string' && pattern.test(value) ? value : undefined;

/** `add` opens the form for a day, `edit` for a saved record. Both are links from the home page. */
const WorkLogsPage = async ({ searchParams }: PageProps<'/my/worklogs'>) => {
	const { month, add, edit } = await searchParams;
	return (
		<WorkLogs
			startMonth={pick(month, /^\d{4}-(0[1-9]|1[0-2])$/)}
			addOn={pick(add, /^\d{4}-\d{2}-\d{2}$/)}
			editId={pick(edit, /^[0-9a-f]{24}$/)}
		/>
	);
};
export default WorkLogsPage;
