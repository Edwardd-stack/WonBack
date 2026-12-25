/**
 * Draws the made-up documents of `samples.ts` with the installed Chrome:
 *
 *   node test/ai-accuracy/make-samples.mjs
 *
 * Needed only after a change of the samples. The files are committed. Playwright is borrowed from `web`.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { fileOf, SAMPLES } from './samples.ts';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const { chromium } = createRequire(at('../../../web/package.json'))('@playwright/test');

const font = async (name) => (await readFile(at(`../../assets/fonts/${name}.ttf`))).toString('base64');
const [regular, bold] = await Promise.all([font('Pretendard-Regular'), font('Pretendard-Bold')]);

const STYLE = `
	@font-face { font-family: P; src: url(data:font/ttf;base64,${regular}); }
	@font-face { font-family: P; font-weight: 700; src: url(data:font/ttf;base64,${bold}); }
	* { box-sizing: border-box; }
	body { margin: 0; font: 16px/1.6 P; color: #222; }
	.paper { width: 720px; padding: 48px; background: #fff; }
	h1 { font-size: 26px; text-align: center; margin: 0 0 20px; }
	h2 { font-size: 18px; margin: 18px 0 6px; }
	table { width: 100%; border-collapse: collapse; }
	th, td { border: 1px solid #888; padding: 6px 10px; height: 39px; text-align: left; font-weight: 400; }
	th { background: #f1f1f1; width: 50%; }
	.columns { display: flex; gap: 12px; }
	.columns > div { flex: 1; }
	.center { text-align: center; margin-top: 28px; }
	.right { text-align: right; font-size: 18px; }
	.message { background: #e9e9eb; border-radius: 18px; padding: 8px 20px; width: 420px; }
	.stain { position: relative; }
	.stain::after { content: ''; position: absolute; inset: -9px -26px; background: #5a3a1c; border-radius: 46% 54% 60% 40%; }
	.sample { margin-top: 32px; font-size: 11px; color: #999; text-align: center; }
	.photo { background: #4a4238; padding: 70px 60px; width: 860px; }
	.photo .paper { transform: rotate(-3.5deg); filter: brightness(0.72) contrast(0.8) blur(0.5px); }
`;

await mkdir(at('./files'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const sample of SAMPLES) {
	const isPhoto = sample.format === 'photo';
	const page = await browser.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: isPhoto ? 1 : 1.5 });
	await page.setContent(`<style>${STYLE}</style><div id="all" class="${isPhoto ? 'photo' : ''}"><div class="paper">
		${sample.html}<p class="sample">가상으로 만든 문서입니다</p></div></div>`);
	await page.evaluate(() => document.fonts.ready);
	const path = at(`./files/${fileOf(sample)}`);
	if (sample.format === 'pdf') await page.pdf({ path, format: 'A4', printBackground: true });
	else await page.locator('#all').screenshot({ path, ...(isPhoto && { type: 'jpeg', quality: 45 }) });
	await page.close();
}
await browser.close();
console.log(`${SAMPLES.length} files`);
