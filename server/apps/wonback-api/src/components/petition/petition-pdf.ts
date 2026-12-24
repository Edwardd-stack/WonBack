import { join } from 'node:path';
import { buffer } from 'node:stream/consumers';
import { LEGAL_BASIS, toKstDate } from '@wonback/wage-engine';
import PDFDocument from 'pdfkit';
import { FONT_DIR } from '../../libs/config.js';
import type { Petition } from '../../libs/dto/petition/petition.js';
import type {
	WageCalculation,
	WageScenario,
	WageSettlement,
} from '../../libs/dto/wage-calculation/wage-calculation.js';
import { Language } from '../../libs/enums/common.enum.js';
import { PetitionStatus } from '../../libs/enums/petition.enum.js';
import { ASSUMPTION_KO, ITEM_KO, SIZE_KO, WAGE_TYPE_KO, WARNING_KO, WEEKDAY_KO } from './petition-labels.js';

const MARGIN = 50;
const INK = '#12151C';
const SUB = '#596172';
const LINE = '#D5DAE3';
const DRAFT_COLOR = '#C2410C';

const won = (amount: number | null): string =>
	amount === null ? '입력 없음' : `${Math.round(amount).toLocaleString('ko-KR')}원`;
const day = (date: string): string => date.replaceAll('-', '. ') + '.';
const hours = (minutes: number | null): string => {
	if (minutes === null) return '–';
	const [h, m] = [Math.floor(minutes / 60), Math.round(minutes % 60)];
	return m ? `${h}시간 ${m}분` : `${h}시간`;
};
/** Letters that the font does not have, such as emoji, would be printed as empty boxes. */
const printable = (text: string): string =>
	text.replace(/\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f/gu, '').replace(/\r\n?/g, '\n');

interface Column {
	title: string;
	width: number;
	align?: 'left' | 'right';
}

/** Draws from top to bottom and starts a new page when something does not fit. */
class Page {
	private readonly left = MARGIN;
	private readonly width: number;

	constructor(private readonly doc: PDFKit.PDFDocument) {
		this.width = doc.page.width - MARGIN * 2;
	}

	public title(text: string): void {
		this.doc.font('bold').fontSize(20).fillColor(INK).text(text, this.left, this.doc.y, { width: this.width });
	}

	public heading(text: string): void {
		this.doc.moveDown(1.2);
		this.keep(60);
		this.doc.font('bold').fontSize(13).fillColor(INK).text(text, this.left, this.doc.y, { width: this.width });
		this.doc.moveDown(0.4);
	}

	public text(value: string, { color = INK, size = 10 } = {}): void {
		this.doc
			.font('regular')
			.fontSize(size)
			.fillColor(color)
			.text(printable(value), this.left, this.doc.y, { width: this.width, lineGap: 3 });
	}

	public facts(rows: [string, string][]): void {
		for (const [name, value] of rows) {
			this.row([
				{ text: name, width: 130, color: SUB },
				{ text: printable(value), width: this.width - 130 },
			]);
		}
	}

	public table(columns: Column[], rows: string[][]): void {
		const cells = (values: string[], color?: string, font?: string) =>
			columns.map(({ width, align }, i) => ({ text: values[i], width: width * this.width, align, color, font }));
		const header = () => {
			this.row(
				cells(
					columns.map(({ title }) => title),
					SUB,
				),
			);
			this.line();
		};
		this.keep(50);
		header();
		for (const values of rows) this.row(cells(values), header);
		this.line();
	}

	private row(
		cells: { text: string; width: number; align?: 'left' | 'right'; color?: string; font?: string }[],
		onNewPage?: () => void,
	): void {
		this.doc.font('regular').fontSize(9.5);
		const height = Math.max(...cells.map(({ text, width }) => this.doc.heightOfString(text, { width: width - 8 })));
		if (this.keep(height + 8)) onNewPage?.();
		const top = this.doc.y + 4;
		let x = this.left;
		for (const { text, width, align = 'left', color = INK } of cells) {
			this.doc
				.font('regular')
				.fontSize(9.5)
				.fillColor(color)
				.text(text, x, top, { width: width - 8, align });
			x += width;
		}
		this.doc.y = top + height + 4;
	}

	private line(): void {
		const y = this.doc.y;
		this.doc
			.moveTo(this.left, y)
			.lineTo(this.left + this.width, y)
			.lineWidth(0.7)
			.strokeColor(LINE)
			.stroke();
	}

	/** True when a new page was started. */
	private keep(height: number): boolean {
		if (this.doc.y + height <= this.doc.page.height - MARGIN - 20) return false;
		this.doc.addPage();
		return true;
	}
}

const drawResult = (page: Page, { months, severance, totals, items }: WageScenario) => {
	const amounts = ({ dueAmount, paidAmount, difference, dueAt }: WageSettlement) => [
		won(dueAmount),
		won(paidAmount),
		difference === null ? '확인 필요' : won(difference),
		day(dueAt),
	];
	page.table(
		[
			{ title: '구분', width: 0.2 },
			{ title: '계산 금액', width: 0.2, align: 'right' },
			{ title: '지급액 (세전)', width: 0.2, align: 'right' },
			{ title: '차이', width: 0.2, align: 'right' },
			{ title: '지급 기준일', width: 0.2, align: 'right' },
		],
		[
			...months.map((month) => [month.month.replace('-', '. '), ...amounts(month)]),
			...(severance ? [['퇴직금', ...amounts(severance)]] : []),
			['합계', won(totals.due), won(totals.paid), won(totals.difference), ''],
		],
	);
	const hasOverpaidMonth = months.some(({ difference }) => difference !== null && difference < 0);
	if (hasOverpaidMonth) page.text('합계의 차이는 계산 금액이 더 큰 달만 더한 값입니다.', { color: SUB, size: 9 });

	page.heading('계산 항목');
	page.table(
		[
			{ title: '월', width: 0.13 },
			{ title: '항목', width: 0.25 },
			{ title: '시간', width: 0.18, align: 'right' },
			{ title: '시간당 금액', width: 0.17, align: 'right' },
			{ title: '배율', width: 0.09, align: 'right' },
			{ title: '금액', width: 0.18, align: 'right' },
		],
		items.map((item) => [
			item.month.replace('-', '. '),
			ITEM_KO[item.type] + (item.needsReview ? ' (확인 필요)' : ''),
			hours(item.minutes),
			item.hourlyRate === null ? '–' : won(item.hourlyRate),
			item.multiplier === null ? '–' : String(item.multiplier),
			won(item.amount),
		]),
	);
};

/** The document of the worker. The same saved record always gives the same content. */
export const createPetitionPdf = async (petition: Petition, calculation: WageCalculation): Promise<Buffer> => {
	const isDraft = petition.petitionStatus === PetitionStatus.DRAFT;
	const madeAt = petition.confirmedAt ?? new Date();
	const doc = new PDFDocument({
		size: 'A4',
		margin: MARGIN,
		bufferPages: true,
		lang: 'ko-KR',
		info: { Title: '근무 기록 및 급여 확인 요약', CreationDate: madeAt, ModDate: madeAt },
	});
	const result = buffer(doc);
	doc.registerFont('regular', join(FONT_DIR, 'Pretendard-Regular.ttf'));
	doc.registerFont('bold', join(FONT_DIR, 'Pretendard-Bold.ttf'));

	const page = new Page(doc);
	const { calcContract: terms, calcPeriod: period, calcScenarios: scenarios } = calculation;
	page.title('근무 기록 및 급여 확인 요약');
	doc.moveDown(0.3);
	page.text(isDraft ? '초안 · 아직 확정하지 않은 문서입니다' : `확정일 ${day(toKstDate(madeAt))}`, {
		color: isDraft ? DRAFT_COLOR : SUB,
	});

	page.heading('기본 정보');
	page.facts([
		['작성자', petition.petitionWriter ?? ''],
		['근무지', petition.petitionWorkplace ?? ''],
		['근무 기간', `${day(terms.startedAt)} – ${terms.endedAt ? day(terms.endedAt) : '현재'}`],
		['약정 급여', `${WAGE_TYPE_KO[terms.wageType]} ${won(terms.wageAmount)} (세전)`],
		['소정 근로', `주 ${terms.weeklyHours}시간 (${terms.workDays.map((weekday) => WEEKDAY_KO[weekday]).join('·')})`],
		['급여일', `${terms.payMonthOffset === 0 ? '당월' : '다음 달'} ${terms.payDay}일`],
		['사업장 인원', SIZE_KO[terms.workplaceSize]],
		['확인 기간', `${day(period.from)} – ${day(period.to)}`],
	]);

	page.heading('작성자가 확인한 내용');
	const { petitionLanguage, petitionStory, petitionContentKo } = petition;
	page.text(
		(petitionLanguage === Language.KO ? petitionStory : petitionContentKo)?.trim() || '(아직 작성하지 않았습니다)',
	);

	for (const scenario of scenarios) {
		const { assumedSize } = scenario;
		page.heading(assumedSize ? `계산 결과 · 사업장 인원이 ${SIZE_KO[assumedSize]}인 경우` : '계산 결과');
		drawResult(page, scenario);
	}

	const notes = [
		...new Set(
			scenarios.flatMap(({ assumptions, warnings }) => [
				...assumptions.map((code) => ASSUMPTION_KO[code]),
				...warnings.map(({ code }) => WARNING_KO[code]),
			]),
		),
	];
	if (notes.length) {
		page.heading('계산에 사용한 가정과 확인할 점');
		page.text(notes.map((note) => `• ${note}`).join('\n'));
	}

	const basis = [...new Set(scenarios.flatMap(({ items }) => items.flatMap((item) => item.basis)))];
	if (basis.length) {
		page.heading('적용 기준');
		page.text(basis.map((code) => `• ${LEGAL_BASIS[code].title}`).join('\n'));
	}

	if (petitionLanguage !== Language.KO && petitionStory.trim()) {
		page.heading('작성자가 쓴 원문');
		page.text(petitionStory.trim());
	}

	const { start, count } = doc.bufferedPageRange();
	for (let i = start; i < start + count; i++) {
		doc.switchToPage(i);
		// The footer is below the margin, where text() would otherwise start a new page.
		doc.page.margins.bottom = 0;
		doc.font('regular').fontSize(8).fillColor(SUB);
		const options = { width: doc.page.width - MARGIN * 2, lineBreak: false } as const;
		const y = doc.page.height - 38;
		doc.text('작성자가 직접 확인한 참고용 자료이며 법률 자문이 아닙니다.', MARGIN, y, options);
		const version = `계산 ${calculation.calcVersion}번 · ${day(calculation.calcAsOf)} · ${i + 1} / ${count}`;
		doc.text(version, doc.page.width - MARGIN - doc.widthOfString(version), y, { lineBreak: false });
	}
	doc.end();
	return await result;
};
