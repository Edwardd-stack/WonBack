import { fileURLToPath } from 'node:url';

/** The API as one Vercel Function. Every address leads here, see `vercel.json`. */
export { default } from '../dist/apps/wonback-api/serverless.js';

// Vercel starts the function in the folder of the repository, but the API looks for its fonts from the folder `server`.
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
