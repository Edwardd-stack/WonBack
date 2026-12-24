import { type NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/libs/session';

export const POST = (request: NextRequest): NextResponse => {
	const site = request.headers.get('sec-fetch-site');
	if (site !== null && site !== 'same-origin') return new NextResponse(null, { status: 403 });
	const response = new NextResponse(null, { status: 204 });
	response.cookies.delete(SESSION_COOKIE);
	return response;
};
