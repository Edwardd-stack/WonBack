import { expect, test } from '@playwright/test';
import { join } from './worker';

test('a member asks, corrects and deletes a question', async ({ page }) => {
	await join(page);
	await page.goto('/community/write');
	// Not the plain number: 13 digits can look like a registration number, which the API refuses.
	const title = `주휴수당 질문 ${Date.now().toString(36)}`;
	await page.getByLabel('제목').fill(title);
	await page.getByLabel('내용').fill('제 번호는 900101-5123456 이에요');
	await page.getByRole('button', { name: '저장하기' }).click();
	await expect(page.getByRole('alert').filter({ hasText: /번호/ })).toBeVisible();
	await page.getByLabel('내용').fill('한 주에 15시간 일했어요');
	await page.getByRole('button', { name: '저장하기' }).click();
	await expect(page.getByRole('heading', { name: title })).toBeVisible();

	await page.getByLabel('댓글 쓰기').fill('기록도 올릴게요');
	await page.getByRole('button', { name: '댓글 남기기' }).click();
	await expect(page.getByRole('heading', { name: '댓글 1' })).toBeVisible();
	await page.getByRole('button', { name: '좋아요 0' }).click();
	await expect(page.getByRole('button', { name: '좋아요 1' })).toHaveAttribute('aria-pressed', 'true');

	await page.getByRole('button', { name: '수정하기' }).first().click();
	await page.getByLabel('내용').fill('한 주에 16시간 일했어요');
	await page.getByRole('button', { name: '저장하기' }).click();
	await expect(page.getByText('한 주에 16시간 일했어요')).toBeVisible();

	await page.getByRole('button', { name: '삭제하기' }).first().click();
	await page.getByRole('dialog').getByRole('button', { name: '삭제하기' }).click();
	await expect(page).toHaveURL('/community');
	await expect(page.getByRole('link', { name: /야간근로는 몇 시부터/ })).toBeVisible();
	await expect(page.getByText(title)).toHaveCount(0);
});

test('a guest reads the community and sees who is a checked specialist', async ({ page }) => {
	await page.goto('/community');
	await page.getByRole('link', { name: /야간근로는 몇 시부터/ }).click();
	await expect(page.getByText(/\(확인된 전문가\)/)).toBeVisible();
	await expect(page.getByRole('link', { name: '로그인하고 댓글 쓰기' })).toBeVisible();
	await expect(page.getByRole('button', { name: /좋아요/ })).toHaveCount(0);
});

test('statistics leave out small groups', async ({ page }) => {
	await page.goto('/stats');
	await expect(page.getByText('5명보다 적은 항목은 보여 주지 않고', { exact: false })).toBeVisible();
	await expect(page.getByText('연장수당')).toBeVisible();
	// Only one worker of the sample data is in Seoul.
	await expect(page.getByText('서울')).toHaveCount(0);
});
