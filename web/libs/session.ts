/** The login token. `httpOnly`, so no script in the browser can read it. */
export const SESSION_COOKIE = 'session';

/** As long as the token itself is valid. */
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

export const API_URL = process.env.API_URL ?? 'http://localhost:3003';

interface GraphQLBody {
	data?: Record<string, unknown> | null;
}

/** Takes the token out of an answer (signup, login, updateMember), so that it goes into the cookie only. */
export const takeToken = ({ data }: GraphQLBody): string | null => {
	let token: string | null = null;
	for (const value of Object.values(data ?? {})) {
		if (value && typeof value === 'object' && 'accessToken' in value) {
			if (typeof value.accessToken === 'string') token = value.accessToken;
			value.accessToken = null;
		}
	}
	return token;
};
