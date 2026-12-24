import { type NextRequest, NextResponse } from 'next/server';
import { API_URL, SESSION_COOKIE, SESSION_SECONDS, takeToken } from '@/libs/session';

/**
 * The browser talks to this address and never sees the token: it is added here from the cookie.
 * The cookie is sent automatically, so requests started by another site are refused.
 */
export const POST = async (request: NextRequest): Promise<NextResponse> => {
	const site = request.headers.get('sec-fetch-site');
	if (site !== null && site !== 'same-origin') return new NextResponse(null, { status: 403 });

	const headers = new Headers({ 'content-type': request.headers.get('content-type') ?? 'application/json' });
	// Uploads are not JSON. The API accepts them only with this header, which a plain form cannot send.
	const preflight = request.headers.get('apollo-require-preflight');
	if (preflight) headers.set('apollo-require-preflight', preflight);
	const session = request.cookies.get(SESSION_COOKIE)?.value;
	if (session) headers.set('authorization', `Bearer ${session}`);

	let answer: Response;
	try {
		answer = await fetch(`${API_URL}/graphql`, {
			method: 'POST',
			headers,
			body: request.body,
			duplex: 'half',
			cache: 'no-store',
		} as RequestInit);
	} catch {
		return NextResponse.json({ errors: [{ message: 'API is not reachable' }] }, { status: 502 });
	}
	const body = (await answer.json()) as Parameters<typeof takeToken>[0] & {
		errors?: { extensions?: { code?: string } }[];
	};
	const token = takeToken(body);
	const response = NextResponse.json(body, { status: answer.status });
	if (token) {
		response.cookies.set(SESSION_COOKIE, token, {
			httpOnly: true,
			sameSite: 'lax',
			secure: request.nextUrl.protocol === 'https:',
			maxAge: SESSION_SECONDS,
			path: '/',
		});
	} else if (session && body.errors?.some(({ extensions }) => extensions?.code === 'UNAUTHENTICATED')) {
		// Expired, or the password was changed on another device.
		response.cookies.delete(SESSION_COOKIE);
	}
	return response;
};
