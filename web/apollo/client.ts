'use client';
import { ApolloClient, ApolloLink, CombinedGraphQLErrors, HttpLink, InMemoryCache } from '@apollo/client';
import { ErrorLink } from '@apollo/client/link/error';
import type { TypedDocumentNode } from '@graphql-typed-document-node/core';
import { print } from 'graphql';

const ENDPOINT = '/api/graphql';
const LOGIN_PAGE = '/account/join';

interface ErrorExtensions {
	code?: string;
	reason?: string;
}

/** The first error of an answer: `reason` names our own messages, `code` everything else. */
export const errorKeyOf = (error: unknown): string => {
	if (!CombinedGraphQLErrors.is(error)) return 'UNKNOWN';
	const { reason, code } = (error.errors[0]?.extensions ?? {}) as ErrorExtensions;
	return reason ?? code ?? 'UNKNOWN';
};

/** The session ended while the page was open. The server has already removed the cookie. */
const toLogin = new ErrorLink(({ error }) => {
	if (errorKeyOf(error) !== 'NOT_AUTHENTICATED' || location.pathname === LOGIN_PAGE) return;
	location.assign(`${LOGIN_PAGE}?next=${encodeURIComponent(location.pathname)}`);
});

export const createClient = () =>
	new ApolloClient({
		link: ApolloLink.from([toLogin, new HttpLink({ uri: ENDPOINT })]),
		cache: new InMemoryCache(),
		defaultOptions: { watchQuery: { fetchPolicy: 'cache-and-network' } },
	});

/** Sends one file with a mutation, as the GraphQL multipart request specification describes. */
export const upload = async <Data, Variables extends { file: File }>(
	mutation: TypedDocumentNode<Data, Variables>,
	variables: Variables,
): Promise<Data> => {
	const body = new FormData();
	body.append('operations', JSON.stringify({ query: print(mutation), variables: { ...variables, file: null } }));
	body.append('map', JSON.stringify({ 0: ['variables.file'] }));
	body.append('0', variables.file);
	const response = await fetch(ENDPOINT, { method: 'POST', headers: { 'apollo-require-preflight': 'true' }, body });
	const result = (await response.json()) as { data?: Data; errors?: { message: string }[] };
	if (result.errors) throw new CombinedGraphQLErrors({ errors: result.errors });
	if (!result.data) throw new Error('Empty answer');
	return result.data;
};
