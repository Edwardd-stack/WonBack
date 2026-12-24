const REQUIRED = ['MONGO_URI'] as const;

/** Stops the server at start-up when a setting is missing, instead of failing on the first request. */
export const validateEnv = (env: Record<string, unknown>): Record<string, unknown> => {
	const missing = REQUIRED.filter((key) => !env[key]);
	if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example`);
	return env;
};
