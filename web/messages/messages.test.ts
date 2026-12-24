import { expect, it } from 'vitest';
import en from './en.json';
import ko from './ko.json';
import uz from './uz.json';

type Texts = { [key: string]: string | Texts };

const flat = (texts: Texts, prefix = ''): [string, string][] =>
	Object.entries(texts).flatMap(([key, value]): [string, string][] =>
		typeof value === 'string' ? [[prefix + key, value]] : flat(value, `${prefix}${key}.`),
	);
/** `month` and `monthShort` name the month in two ways, and each language uses the one it needs. */
const FREE = new Set(['common.month', 'common.monthShort']);
const shape = (texts: Texts) =>
	flat(texts).map(([key, value]) => [
		key,
		FREE.has(key) ? null : [...new Set(value.match(/\{\w+/g))].toSorted((a, b) => a.localeCompare(b)),
	]);

it.each([
	['English', en],
	['Uzbek', uz],
])('%s has every text of the Korean file, with the same values in it', (_, texts) => {
	expect(shape(texts)).toEqual(shape(ko));
	expect(flat(texts).filter(([, value]) => !value.trim())).toEqual([]);
});
