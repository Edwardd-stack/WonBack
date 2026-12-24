export const LOCALES = ['ko', 'en', 'uz'] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_COOKIE = 'locale';

export const LOCALE_NAMES: Record<Locale, string> = { ko: '한국어', en: 'English', uz: 'Oʻzbekcha' };

const isLocale = (value: string | undefined): value is Locale => LOCALES.includes(value as Locale);

/** The choice of the visitor, else the first language of the browser that we have, else Korean. */
export const pickLocale = (saved: string | undefined, acceptLanguage: string | null): Locale => {
	if (isLocale(saved)) return saved;
	const wanted = (acceptLanguage ?? '').split(',').map((part) => part.trim().slice(0, 2).toLowerCase());
	return wanted.find(isLocale) ?? 'ko';
};
