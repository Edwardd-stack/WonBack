import { validateEnv } from './env.js';

describe('validateEnv', () => {
	const env = { MONGO_URI: 'mongodb://127.0.0.1/test', SECRET_TOKEN: 'x'.repeat(32), OTHER: '1' };

	it('names every missing setting', () => {
		expect(() => validateEnv({})).toThrow('MONGO_URI, SECRET_TOKEN');
	});

	it('rejects a short token secret', () => {
		expect(() => validateEnv({ ...env, SECRET_TOKEN: 'short' })).toThrow('at least 32');
	});

	it.each(['uploads', 'uploads/evidences', './public/../uploads'])(
		'rejects a public folder for documents: %s',
		(dir) => {
			expect(() => validateEnv({ ...env, EVIDENCE_DIR: dir })).toThrow('EVIDENCE_DIR');
		},
	);

	it('accepts only the known demo mode', () => {
		expect(() => validateEnv({ ...env, DEMO_MODE: 'Public' })).toThrow('DEMO_MODE');
		expect(() => validateEnv({ ...env, DEMO_MODE: 'public' })).not.toThrow();
		expect(() => validateEnv({ ...env, DEMO_MODE: '' })).not.toThrow();
	});

	it('returns the settings unchanged when complete', () => {
		expect(validateEnv(env)).toBe(env);
	});
});
