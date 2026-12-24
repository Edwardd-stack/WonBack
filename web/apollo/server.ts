import 'server-only';
import type { TypedDocumentNode } from '@graphql-typed-document-node/core';
import { print } from 'graphql';
import { API_URL } from '@/libs/session';

const TIMEOUT = 5000;

/**
 * Public data for server components: no session is sent, so everybody can share the answer.
 * null = the API did not answer.
 */
export const queryPublic = async <Data, Variables>(
	document: TypedDocumentNode<Data, Variables>,
	variables: Variables,
	revalidate: number,
): Promise<Data | null> => {
	try {
		const response = await fetch(`${API_URL}/graphql`, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ query: print(document), variables }),
			next: { revalidate },
			signal: AbortSignal.timeout(TIMEOUT),
		});
		const { data } = (await response.json()) as { data?: Data };
		return data ?? null;
	} catch (err) {
		console.error('The API did not answer:', err);
		return null;
	}
};
