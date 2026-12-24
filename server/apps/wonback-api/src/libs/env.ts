const REQUIRED = ['MONGO_URI', 'SECRET_TOKEN'] as const;
const MIN_SECRET_LENGTH = 32;

/** Stops the server at start-up when a setting is missing, instead of failing on the first request. */
export const validateEnv = (env: Record<string, unknown>): Record<string, unknown> => {
	const missing = REQUIRED.filter((key) => !env[key]);
	if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example`);
	if (String(env.SECRET_TOKEN).length < MIN_SECRET_LENGTH) {
		throw new Error(`SECRET_TOKEN must have at least ${MIN_SECRET_LENGTH} characters`);
	}
	return env;
};
