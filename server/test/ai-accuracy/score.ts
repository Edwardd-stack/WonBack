import type { EvidenceData } from '../../apps/wonback-api/src/libs/dto/evidence/evidence-data.js';
import type { Sample } from './samples.js';

/**
 * right: as expected, also when nothing should be read.
 * missed: the value is on the document, but the answer is empty. The worker types it in.
 * wrong: another value than on the document. invented: a value that is not on the document.
 * The last two are the dangerous ones, because they look like a good answer.
 */
export type Verdict = 'right' | 'missed' | 'wrong' | 'invented';

export interface FieldScore {
	sample: Sample;
	field: string;
	expected: unknown;
	got: unknown;
	verdict: Verdict;
}

export const judge = (expected: unknown, got: unknown): Verdict => {
	const accepted: unknown[] = Array.isArray(expected) ? expected : [expected];
	if (accepted.includes(got ?? null)) return 'right';
	if (got === null || got === undefined) return 'missed';
	return accepted.every((value) => value === null) ? 'invented' : 'wrong';
};

export const score = (sample: Sample, answer: EvidenceData): FieldScore[] =>
	Object.entries(sample.expected).map(([field, expected]) => {
		const got = answer[field as keyof EvidenceData] ?? null;
		return { sample, field, expected, got, verdict: judge(expected, got) };
	});

const VERDICTS: readonly Verdict[] = ['right', 'missed', 'wrong', 'invented'];
const count = (scores: readonly FieldScore[], verdict: Verdict) => scores.filter((s) => s.verdict === verdict).length;
const show = (value: unknown): string =>
	Array.isArray(value) ? value.map(show).join(' 또는 ') : value === null ? '(없음)' : `${value as string | number}`;

const groupTable = (title: string, scores: readonly FieldScore[], keyOf: (score: FieldScore) => string): string => {
	const keys = [...new Set(scores.map(keyOf))];
	const line = (name: string, list: readonly FieldScore[]) =>
		`| ${name} | ${list.length} | ${VERDICTS.map((verdict) => count(list, verdict)).join(' | ')} |`;
	return [
		`| ${title} | 값 | 정확 | 누락 | 오답 | 없는 값 생성 |`,
		'|---|---:|---:|---:|---:|---:|',
		...keys.map((key) =>
			line(
				key,
				scores.filter((s) => keyOf(s) === key),
			),
		),
		line('**전체**', scores),
	].join('\n');
};

export const report = (
	scores: readonly FieldScore[],
	failed: readonly Sample[],
	{ model, thinking, date }: { model: string; thinking: string; date: string },
): string => {
	const documents = new Set(scores.map(({ sample }) => sample.id)).size;
	const mistakes = scores.filter(({ verdict }) => verdict !== 'right');
	return `# AI 추출 정확도

- 측정일: ${date} · 모델: \`${model}\` (thinking: ${thinking})
- 가상으로 만든 문서 ${documents}건을 한 번씩 읽은 결과입니다. 문서 수가 적어 실제 문서에서의 정확도를 뜻하지는 않습니다.
- 손글씨와 실제 카메라 사진은 포함하지 않았습니다. "photo"는 기울기, 어두움, 흐림을 흉내 낸 이미지입니다.
${failed.length ? `- 응답을 받지 못해 결과에서 뺀 문서: ${failed.map(({ id }) => id).join(', ')}\n` : ''}
## 항목별

${groupTable('항목', scores, ({ field }) => field)}

## 파일 형식별

${groupTable('형식', scores, ({ sample }) => sample.format)}

## 기대와 다른 값

${
	mistakes.length
		? [
				'| 문서 | 특징 | 항목 | 기대 | 응답 | 구분 |',
				'|---|---|---|---|---|---|',
				...mistakes.map(
					({ sample, field, expected, got, verdict }) =>
						`| ${sample.id} | ${sample.about} | ${field} | ${show(expected)} | ${show(got)} | ${verdict} |`,
				),
			].join('\n')
		: '없음'
}
`;
};
