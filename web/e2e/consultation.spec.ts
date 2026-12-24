import { expect, test, type Page } from '@playwright/test';
import { choose, firstMonday, join, lastMonth } from './worker';

const enterAs = async (page: Page, name: string) => {
	await page.goto('/account/join');
	await page.getByRole('button', { name }).click();
	await expect(page).not.toHaveURL(/join/);
};

/** Sends data through the same address as the pages do. The forms are tested in pay-check.spec.ts. */
const api = async (page: Page, query: string, variables: object) => {
	const response = await page.request.post('/api/graphql', { data: { query, variables } });
	const { data, errors } = (await response.json()) as { data: Record<string, { _id: string }>; errors?: unknown };
	expect(errors).toBeUndefined();
	return Object.values(data)[0]._id;
};

const newCase = async (page: Page) => {
	const month = lastMonth();
	const day = firstMonday(month);
	const workplaceId = await api(page, 'mutation ($input: WorkplaceInput!) { createWorkplace(input: $input) { _id } }', {
		input: {
			workplaceName: '비밀 공장',
			workplaceRegion: 'DAEJEON',
			workplaceIndustry: 'MANUFACTURING',
			workplaceSize: 'FROM_5_TO_29',
			workplaceExemptType: 'NONE',
			wageType: 'HOURLY',
			wageAmount: 11_000,
			weeklyHours: 40,
			workDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
			payDay: 10,
			breakMinutes: 60,
			hasContract: true,
			startedAt: `${month}-01`,
		},
	});
	await api(page, 'mutation ($input: WorkLogInput!) { createWorkLog(input: $input) { _id } }', {
		input: {
			workplaceId,
			workDate: day,
			workStatus: 'WORKED',
			workStartAt: `${day}T09:00:00+09:00`,
			workEndAt: `${day}T20:00:00+09:00`,
		},
	});
	const last = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).toISOString().slice(0, 10);
	const caseId = await api(page, 'mutation ($input: CaseInput!) { createCase(input: $input) { _id } }', {
		input: {
			workplaceId,
			caseTypes: ['OVERTIME'],
			caseLanguage: 'KO',
			casePeriodStart: `${month}-01`,
			casePeriodEnd: last,
			caseReportedAmount: 0,
		},
	});
	await api(page, 'mutation ($id: String!) { calculateWage(caseId: $id) { _id } }', { id: caseId });
	return caseId;
};

test('a worker chooses what to share, talks to a specialist and ends the access', async ({ page, browser }) => {
	await join(page);
	const caseId = await newCase(page);
	await page.goto(`/my/cases/${caseId}/result`);
	await page.getByRole('link', { name: /전문가 찾기/ }).click();
	await page.getByRole('link', { name: /김샘플 노무사/ }).click();

	// Nothing but the necessary part is chosen beforehand.
	const logs = page.getByRole('checkbox', { name: /근무 기록/ });
	await expect(logs).not.toBeChecked();
	await expect(page.getByRole('checkbox', { name: /연결한 자료/ })).not.toBeChecked();
	await logs.check();
	await page.getByLabel('물어볼 내용').fill('연장수당이 맞는지 궁금해요');
	await page.getByRole('button', { name: /동의하고 요청하기/ }).click();
	await expect(page).toHaveURL(/\/my\/consultations\/\w+/);
	const address = page.url();

	const other = await browser.newContext({ locale: 'ko-KR' });
	const agent = await other.newPage();
	await enterAs(agent, '전문가로 보기');
	await agent.goto(address);
	await expect(agent.getByRole('heading', { name: '근로자' })).toBeVisible();
	await expect(agent.getByRole('heading', { name: '근무 기록' })).toHaveCount(0);
	await agent.getByRole('button', { name: '수락' }).click();
	await agent.getByRole('dialog').getByRole('button', { name: '수락' }).click();

	await expect(agent.getByRole('heading', { name: '근무 기록' })).toBeVisible();
	await expect(agent.getByText('09:00–20:00')).toBeVisible();
	await expect(agent.getByRole('heading', { name: '자료' })).toHaveCount(0);
	await expect(agent.getByText('비밀 공장')).toHaveCount(0);
	await agent.getByLabel('메시지 쓰기').fill('기록을 확인했어요');
	await agent.getByRole('button', { name: '보내기' }).click();
	await expect(agent.getByRole('listitem').filter({ hasText: '기록을 확인했어요' })).toBeVisible();

	await page.reload();
	await expect(page.getByText('기록을 확인했어요')).toBeVisible();
	await page.getByRole('button', { name: '공유 철회' }).click();
	await page.getByRole('dialog').getByRole('button', { name: '공유 철회' }).click();
	await expect(page.getByText('취소됨')).toBeVisible();

	await agent.reload();
	await expect(agent.getByText('공유를 철회해서', { exact: false })).toBeVisible();
	await expect(agent.getByRole('heading', { name: '근무 기록' })).toHaveCount(0);
	await expect(agent.getByText('기록을 확인했어요')).toHaveCount(0);
	await other.close();

	await page.goto(`/my/cases/${caseId}/result`);
	await expect(page.getByText('전문가가 내용을 봤어요').first()).toBeVisible();
});

test('a specialist sees open requests without names', async ({ page }) => {
	await enterAs(page, '전문가로 보기');
	await expect(page).toHaveURL('/agent');
	await page.goto('/agent/cases');
	const request = page.getByRole('article').filter({ hasText: '서울 · 운수' }).first();
	await expect(request).toBeVisible();
	await expect(page.getByText('샘플 물류센터')).toHaveCount(0);
	await choose(page, '지역', '부산');
	await expect(request).toHaveCount(0);
});

test('a guest can look for a specialist, and unchecked ones are not shown', async ({ page }) => {
	await page.goto('/agents');
	await expect(page.getByRole('link', { name: /김샘플 노무사/ })).toBeVisible();
	await expect(page.getByText('샘플 지원센터')).toHaveCount(0);
	await page.getByRole('link', { name: /김샘플 노무사/ }).click();
	await expect(page.getByRole('link', { name: '로그인하고 상담 요청하기' })).toBeVisible();
});
