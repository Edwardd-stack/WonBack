import { relative, resolve } from 'node:path';
import { getEvidenceDir, getUploadDir, PUBLIC_DEMO } from './config.js';

const REQUIRED = ['MONGO_URI', 'SECRET_TOKEN'] as const;
const MIN_SECRET_LENGTH = 32;

/** Stops the server at start-up when a setting is missing, instead of failing on the first request. */
export const validateEnv = (env: Record<string, unknown>): Record<string, unknown> => {
	const missing = REQUIRED.filter((key) => !env[key]);
	if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example`);
	if (String(env.SECRET_TOKEN).length < MIN_SECRET_LENGTH) {
		throw new Error(`SECRET_TOKEN must have at least ${MIN_SECRET_LENGTH} characters`);
	}
	// A typing mistake must not leave the uploads of a public demo open.
	if (env.DEMO_MODE && env.DEMO_MODE !== PUBLIC_DEMO) throw new Error(`DEMO_MODE must be empty or ${PUBLIC_DEMO}`);
	const dirs = env as NodeJS.ProcessEnv;
	const fromUploads = relative(resolve(getUploadDir(dirs)), resolve(getEvidenceDir(dirs)));
	if (!fromUploads.startsWith('..')) throw new Error('EVIDENCE_DIR must be outside UPLOAD_DIR, which is public');
	return env;
};
