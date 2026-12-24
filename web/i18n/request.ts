import { cookies, headers } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { LOCALE_COOKIE, pickLocale } from './locale';

/** The address does not change with the language: the choice is kept in a cookie. */
export default getRequestConfig(async () => {
	const locale = pickLocale((await cookies()).get(LOCALE_COOKIE)?.value, (await headers()).get('accept-language'));
	const { default: messages } = (await import(`../messages/${locale}.json`)) as { default: Record<string, never> };
	// Every date in this service is a Korean date.
	return { locale, messages, timeZone: 'Asia/Seoul' };
});
