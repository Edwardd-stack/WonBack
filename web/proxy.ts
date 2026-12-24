import { type NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/libs/session';

/** Only a shortcut to the login page. What a member may see is decided by the API. */
export const proxy = (request: NextRequest): NextResponse => {
	if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
	const url = new URL('/account/join', request.url);
	url.searchParams.set('next', request.nextUrl.pathname);
	return NextResponse.redirect(url);
};

export const config = { matcher: ['/my/:path*', '/admin/:path*', '/agent/:path*', '/community/write'] };
