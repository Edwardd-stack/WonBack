import { expect, test } from '@playwright/test';
import { choose, firstMonday, join, lastMonth, pick } from './worker';

test('from signup to a Korean document', async ({ page, context }) => {
	const month = lastMonth();
	await join(page);

	await test.step('workplace', async () => {
		await page.getByRole('link', { name: '근무지 등록하기' }).click();
		await page.getByLabel('근무지 이름').fill('샘플 공장');
		await page.getByLabel('금액 (세전)').fill('11000');
		await page.getByLabel('첫 근무일').fill(`${month}-01`);
		await pick(page, '함께 일하는 사람 수', '5–29명');
		await page.getByRole('button', { name: '다음' }).click();
		await choose(page, '지역', '대전');
		await choose(page, '업종', '제조업');
		await page.getByRole('button', { name: '저장하기' }).click();
		await expect(page.getByRole('button', { name: '출근하기' })).toBeVisible();
	});

	await test.step('a day of 11 hours with a break of one hour', async () => {
		await page.goto(`/my/worklogs?month=${month}`);
		await page.getByRole('button', { name: '직접 입력' }).click();
		await page.getByLabel('날짜', { exact: true }).fill(firstMonday(month));
		await page.getByLabel('출근', { exact: true }).fill('09:00');
		await page.getByLabel('퇴근', { exact: true }).fill('20:00');
		await page.getByRole('button', { name: '저장하기' }).click();
		await expect(page.getByRole('dialog')).toBeHidden();
	});

	await test.step('pay check', async () => {
		await page.goto('/my/cases/new');
		await pick(page, '확인할 항목', '연장수당');
		await page.getByRole('button', { name: '계산하기' }).click();
		await expect(page).toHaveURL(/\/result$/);
		// 8 hours, and 2 more hours with 50% on top: 11,000 × (8 + 2 × 1.5)
		await expect(page.getByText('121,000원').first()).toBeVisible();
		await expect(page.getByText('확인 필요').first()).toBeVisible();

		await page.getByRole('button', { name: '받은 금액 입력' }).first().click();
		await page.getByRole('dialog').getByRole('textbox').first().fill('88000');
		await page.getByRole('dialog').getByRole('button', { name: '다시 계산하기' }).click();
		await expect(page.getByText('차이 있음').first()).toBeVisible();
		await expect(page.getByText('33,000원').first()).toBeVisible();
	});

	await test.step('document', async () => {
		await page.getByRole('link', { name: '한국어 서류 만들기' }).click();
		await page.getByLabel('있었던 일').fill('연장근로 2시간이 급여에 있는지 함께 확인하고 싶습니다.');
		const [opened] = await Promise.all([
			context.waitForEvent('page'),
			page.getByRole('button', { name: '미리보기' }).click(),
		]);
		await expect(page.getByRole('button', { name: '서류 확정하기' })).toBeEnabled();
		await opened.close();

		await page.getByRole('button', { name: '서류 확정하기' }).click();
		await page.getByRole('dialog').getByRole('button', { name: '서류 확정하기' }).click();
		await expect(page.getByText('확정한 서류')).toBeVisible();
	});
});
