import type ko from './messages/ko.json';
import type { Locale } from './i18n/locale';

declare module 'next-intl' {
	interface AppConfig {
		Locale: Locale;
		Messages: typeof ko;
	}
}
