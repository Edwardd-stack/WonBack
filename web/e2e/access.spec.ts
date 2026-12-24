import { expect, test } from '@playwright/test';
import { join } from './worker';

test('a guest is asked to log in and comes back', async ({ page }) => {
	await page.goto('/my/cases');
	await expect(page).toHaveURL('/account/join?next=%2Fmy%2Fcases');
});

test('a worker does not see the pages of administrators', async ({ page }) => {
	await join(page);
	await page.goto('/admin/members');
	await expect(page).toHaveURL('/my');
});

test('no script can read the session', async ({ page, context }) => {
	await join(page);
	expect(await page.evaluate(() => document.cookie)).not.toContain('session');
	const session = (await context.cookies()).find(({ name }) => name === 'session');
	expect(session).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
});

test('the language and the theme stay after a reload', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: /언어 선택/ }).click();
	await page.getByRole('menuitem', { name: /Oʻzbek/ }).click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
	await page.getByRole('button', { name: /Tungi/ }).click();
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
