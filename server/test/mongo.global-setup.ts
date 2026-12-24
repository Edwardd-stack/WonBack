import { MongoMemoryServer } from 'mongodb-memory-server';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
	export interface ProvidedContext {
		mongoUri: string;
	}
}

/** Starts one temporary MongoDB for the e2e run. No real database is touched. */
export default async function setup(project: TestProject) {
	const mongod = await MongoMemoryServer.create();
	project.provide('mongoUri', mongod.getUri());
	return async () => {
		// Nothing here is kept, so there is no reason to wait until it is written to the disk.
		mongod.instanceInfo?.instance.mongodProcess?.kill('SIGKILL');
		await mongod.stop();
	};
}
