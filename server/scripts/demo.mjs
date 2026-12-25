/**
 * Starts the API on a temporary database with made-up data, to try the service without any setup:
 *
 *   npm run demo            (server)
 *   npm run demo            (web)
 *
 * Accounts: demo_worker, demo_agent and demo_admin, password `wonback-demo`. Everything is gone after Ctrl+C.
 */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { addSampleData, PASSWORD, startApi } from './sample-data.mjs';

const PORT = process.env.PORT_API ?? '3003';

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri('wonback-demo');
const files = await mkdtemp(join(tmpdir(), 'wonback-demo-'));

const api = startApi(PORT, {
	MONGO_URI: uri,
	UPLOAD_DIR: join(files, 'uploads'),
	EVIDENCE_DIR: join(files, 'evidences'),
});

const stop = async () => {
	api.kill();
	// Nothing here is kept, so there is no reason to wait until it is written to the disk.
	mongod.instanceInfo?.instance.mongodProcess?.kill('SIGKILL');
	await rm(files, { recursive: true, force: true });
	process.exit(api.exitCode ?? 0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
api.on('exit', stop);

await addSampleData(PORT, uri);

console.log(
	`Demo API: http://127.0.0.1:${PORT}/graphql\nAccounts: demo_worker, demo_agent, demo_admin (password ${PASSWORD})`,
);
