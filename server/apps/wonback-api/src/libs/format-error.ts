import { HttpStatus, Logger } from '@nestjs/common';
import type { GraphQLError, GraphQLFormattedError } from 'graphql';
import { Message } from './enums/common.enum.js';

interface HttpErrorBody {
	statusCode?: number;
	message?: string | string[];
}

/** `Wrong password, please try again!` → `WRONG_PASSWORD`, so that the client can show it in its own language. */
const REASONS = new Map<string, string>(Object.entries(Message).map(([reason, message]) => [message, reason]));

const logger = new Logger('GraphQL');

/** One error shape for the client: `message`, `code` and, for our own messages, `reason`. Details of unexpected errors stay on the server. */
export const formatError = (formatted: GraphQLFormattedError, error: unknown): GraphQLFormattedError => {
	const { path, extensions } = formatted;
	const { statusCode, message } = (extensions?.originalError ?? {}) as HttpErrorBody;

	const text = Array.isArray(message) ? message.join(', ') : (message ?? formatted.message);
	const reason = REASONS.get(text);

	// An outage that we have named ourselves, like that of the AI, holds no detail to hide.
	if (statusCode && (statusCode < 500 || reason)) {
		return {
			message: text,
			path,
			extensions: { code: statusCode === 401 ? 'UNAUTHENTICATED' : HttpStatus[statusCode], ...(reason && { reason }) },
		};
	}

	const code = extensions?.code;
	if (code && code !== 'INTERNAL_SERVER_ERROR') return { message: formatted.message, path, extensions: { code } };

	// Nest has already logged what a resolver threw.
	if (!(error as GraphQLError).originalError) logger.error(error);
	return { message: Message.SOMETHING_WENT_WRONG, path, extensions: { code: 'INTERNAL_SERVER_ERROR' } };
};
