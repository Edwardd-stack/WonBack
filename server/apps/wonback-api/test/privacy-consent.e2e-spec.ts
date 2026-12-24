import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { CONSENT_VERSIONS } from './../src/libs/config.js';
import type { PrivacyConsent } from './../src/libs/dto/privacy-consent/privacy-consent.js';
import { PrivacyConsentType } from './../src/libs/enums/privacy-consent.enum.js';
import { codeOf, startApi } from './api.js';

const CONSENT = `_id consentType consentVersion consentLanguage consentAgreedAt consentWithdrawnAt`;
const AGREE = `mutation ($input: PrivacyConsentInput!) { agreePrivacyConsent(input: $input) { ${CONSENT} } }`;
const WITHDRAW = `mutation ($type: PrivacyConsentType!) { withdrawPrivacyConsent(consentType: $type) { ${CONSENT} } }`;
const MINE = `{ getMyPrivacyConsents { ${CONSENT} } }`;
const AI = 'AI_OVERSEAS_TRANSFER';

describe('privacy consents (e2e)', () => {
	let api: Awaited<ReturnType<typeof startApi>>;
	const agree = (token?: string, extra: object = {}) =>
		api.gql(AGREE, { input: { consentType: AI, consentVersion: '1.0', consentLanguage: 'UZ', ...extra } }, token);
	const withdraw = (token?: string, type = AI) => api.gql(WITHDRAW, { type }, token);
	const mine = async (token: string) => (await api.gql(MINE, {}, token)).data?.getMyPrivacyConsents as PrivacyConsent[];

	beforeAll(async () => {
		api = await startApi();
	});
	afterAll(async () => {
		CONSENT_VERSIONS[PrivacyConsentType.AI_OVERSEAS_TRANSFER] = '1.0';
		await api.app.close();
	});

	it('saves the version and language of the text', async () => {
		const { accessToken } = await api.signup('agree1');
		const { data } = await agree(accessToken);
		expect(data?.agreePrivacyConsent).toMatchObject({
			consentType: AI,
			consentVersion: '1.0',
			consentLanguage: 'UZ',
			consentWithdrawnAt: null,
		});
	});

	it('keeps service and AI consent apart', async () => {
		const { accessToken } = await api.signup('apart1');
		await agree(accessToken, { consentType: 'SERVICE' });
		await agree(accessToken);
		await withdraw(accessToken);

		const consents = await mine(accessToken);
		expect(consents.find((c) => String(c.consentType) === 'SERVICE')?.consentWithdrawnAt).toBeNull();
		expect(consents.find((c) => String(c.consentType) === AI)?.consentWithdrawnAt).not.toBeNull();
	});

	it('keeps the history when a member withdraws and agrees again', async () => {
		const { accessToken } = await api.signup('history1');
		const first = (await agree(accessToken)).data?.agreePrivacyConsent;
		const withdrawn = (await withdraw(accessToken)).data?.withdrawPrivacyConsent;
		expect(withdrawn).toEqual({ ...first, consentWithdrawnAt: expect.any(String) });
		const second = (await agree(accessToken)).data?.agreePrivacyConsent;

		expect(await mine(accessToken)).toEqual([second, withdrawn]);
	});

	it('makes one record when the button is pressed several times', async () => {
		const { accessToken } = await api.signup('double1');
		const results = await Promise.all([1, 2, 3, 4].map(() => agree(accessToken)));
		expect(new Set(results.map((r) => r.data?.agreePrivacyConsent._id)).size).toBe(1);
		expect(await mine(accessToken)).toHaveLength(1);
	});

	it('refuses a version that is not the current one', async () => {
		const { accessToken } = await api.signup('version1');
		expect(codeOf(await agree(accessToken, { consentVersion: '0.9' }))).toBe('BAD_REQUEST');
		expect(await mine(accessToken)).toEqual([]);
	});

	it('adds a record for a new version, and one withdrawal ends both', async () => {
		const { accessToken } = await api.signup('version2');
		await agree(accessToken);
		CONSENT_VERSIONS[PrivacyConsentType.AI_OVERSEAS_TRANSFER] = '1.1';
		await agree(accessToken, { consentVersion: '1.1' });
		expect((await mine(accessToken)).map((c) => c.consentVersion)).toEqual(['1.1', '1.0']);

		await withdraw(accessToken);
		expect((await mine(accessToken)).every((c) => c.consentWithdrawnAt)).toBe(true);
		CONSENT_VERSIONS[PrivacyConsentType.AI_OVERSEAS_TRANSFER] = '1.0';
	});

	it('is private and needs a login', async () => {
		const one = await api.signup('mine1');
		const two = await api.signup('mine2');
		await agree(one.accessToken);
		expect(await mine(two.accessToken)).toEqual([]);
		expect(codeOf(await withdraw(two.accessToken))).toBe('NOT_FOUND');
		for (const result of [await agree(), await withdraw(), await api.gql(MINE)]) {
			expect(codeOf(result)).toBe('UNAUTHENTICATED');
		}
	});

	it('does not let code rewrite a saved record', async () => {
		const { _id, accessToken } = await api.signup('fixed1');
		await agree(accessToken);
		const model = api.app.get<Model<PrivacyConsent>>(getModelToken('PrivacyConsent'));
		await model.updateOne({ memberId: _id }, { consentVersion: '9.9', consentAgreedAt: new Date(0) });
		const [consent] = await mine(accessToken);
		expect(consent.consentVersion).toBe('1.0');
	});
});
