import { expect, it } from 'vitest';
import { takeToken } from './session';

it('takes the token out of the answer', () => {
	const body = { data: { login: { memberNick: 'worker', accessToken: 'secret' } } };
	expect(takeToken(body)).toBe('secret');
	expect(JSON.stringify(body)).not.toContain('secret');
});

it('leaves other answers as they are', () => {
	const body = { data: { getUnreadNotificationCount: 3, getNotices: { list: [] }, checkAuth: null } };
	expect(takeToken(body)).toBeNull();
	expect(body.data).toEqual({ getUnreadNotificationCount: 3, getNotices: { list: [] }, checkAuth: null });
	expect(takeToken({ data: null })).toBeNull();
});
