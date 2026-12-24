import { validateEnv } from './env.js';

describe('validateEnv', () => {
	it('names every missing setting', () => {
		expect(() => validateEnv({})).toThrow('MONGO_URI');
	});

	it('returns the settings unchanged when complete', () => {
		const env = { MONGO_URI: 'mongodb://127.0.0.1/test', OTHER: '1' };
		expect(validateEnv(env)).toBe(env);
	});
});
