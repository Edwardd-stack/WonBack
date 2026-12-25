import { expect, type Page } from '@playwright/test';

/** Not a real account: the database is gone after the run. */
const PASSWORD = 'browser-test-only';
let count = 0;

/** A new worker, so that tests do not depend on each other. */
export const join = async (page: Page) => {
	const id = `${process.pid}${++count}`.slice(-8).padStart(8, '1');
	await page.goto('/account/join');
	await page.getByLabel('닉네임').fill(`w${id}`);
	await page.getByLabel('휴대전화 번호').fill(`010${id}`);
	await page.getByLabel('비밀번호').fill(PASSWORD);
	await page.getByLabel('만 18세 이상입니다').check();
	await page.getByLabel('개인정보 수집·이용에 동의합니다').check();
	await page.getByRole('button', { name: '가입하기' }).click();
	await expect(page).toHaveURL('/my');
};

/** Opens a sample account. Waits for the login: leaving the page earlier would cancel it. */
export const enterAs = async (page: Page, name: string) => {
	await page.goto('/account/join');
	await page.getByRole('button', { name }).click();
	await expect(page).not.toHaveURL(/join/);
};

export const choose = async (page: Page, label: string, option: string) => {
	await page.getByRole('combobox', { name: label }).click();
	await page.getByRole('option', { name: option, exact: true }).click();
};

/** A radio button or checkbox that is drawn as a chip. */
export const pick = (page: Page, group: string, option: string) =>
	page.getByRole('group', { name: group }).getByText(option, { exact: true }).click();

/** `2026-11` for the month before this one, in Korea. */
export const lastMonth = () => {
	const [year, month] = new Date(Date.now() + 9 * 3_600_000).toISOString().split('-').map(Number);
	return new Date(Date.UTC(year, month - 2, 1)).toISOString().slice(0, 7);
};

/** The first Monday of a month, `YYYY-MM-DD`. */
export const firstMonday = (month: string) => {
	const first = new Date(`${month}-01T00:00:00Z`);
	first.setUTCDate(1 + ((8 - first.getUTCDay()) % 7));
	return first.toISOString().slice(0, 10);
};
