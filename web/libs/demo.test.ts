import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDemoAccounts, isDemo, isPublicDemo } from './demo';

describe('demo mode', () => {
	afterEach(() => vi.unstubAllEnvs());
	const rolesIn = (mode: string) => {
		vi.stubEnv('DEMO_MODE', mode);
		return getDemoAccounts().map(({ role }) => role);
	};

	it('offers no sample account on the real service', () => {
		expect(rolesIn('')).toEqual([]);
		expect(isDemo()).toBe(false);
	});
	it('offers every role on this computer', () => {
		expect(rolesIn('true')).toEqual(['USER', 'AGENT', 'ADMIN']);
		expect(isPublicDemo()).toBe(false);
	});
	it('leaves out the administrator in public', () => {
		expect(rolesIn('public')).toEqual(['USER', 'AGENT']);
		expect(isDemo()).toBe(true);
	});
});
