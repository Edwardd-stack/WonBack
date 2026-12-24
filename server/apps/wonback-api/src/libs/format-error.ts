import { HttpStatus, Logger } from '@nestjs/common';
import { GraphQLError, type GraphQLFormattedError } from 'graphql';
import { Message } from './enums/common.enum.js';

interface HttpErrorBody {
	statusCode?: number;
	message?: string | string[];
}

const logger = new Logger('GraphQL');

/** One error shape for the client: `message` and `code`. Details of unexpected errors stay on the server. */
export const formatError = (formatted: GraphQLFormattedError, error: unknown): GraphQLFormattedError => {
	const { path, extensions } = formatted;
	const { statusCode, message } = (extensions?.originalError ?? {}) as HttpErrorBody;

	if (statusCode && statusCode < 500) {
		return {
			message: Array.isArray(message) ? message.join(', ') : (message ?? formatted.message),
			path,
			extensions: {
				code: statusCode === 401 ? 'UNAUTHENTICATED' : HttpStatus[statusCode],
			},
		};
	}

	const code = extensions?.code;
	if (code && code !== 'INTERNAL_SERVER_ERROR') return { message: formatted.message, path, extensions: { code } };

	// Nest has already logged what a resolver threw.
	if (!(error instanceof GraphQLError && error.originalError)) logger.error(error);
	return { message: Message.SOMETHING_WENT_WRONG, path, extensions: { code: 'INTERNAL_SERVER_ERROR' } };
};
