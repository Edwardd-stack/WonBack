/**
 * Writes the made-up data into the database of the public demo:
 *
 *   npm run demo:seed               a new database
 *   npm run demo:seed -- --reset    deletes everything in it first, also what visitors have written
 *
 * Needs DEMO_MONGO_URI in `.env`. Its database must be called `wonback-demo` (in capital or small
 * letters), so that no other one is ever touched.
 * The dates count back from today: run it again with --reset when they look old.
 */
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import mongoose from 'mongoose';
import { addSampleData, startApi } from './sample-data.mjs';

const DATABASE = 'wonback-demo';
const PORT = process.env.PORT_API ?? '3013';

const fail = (message) => {
	console.error(message);
	process.exit(1);
};

if (existsSync('.env')) process.loadEnvFile('.env');
const uri = process.env.DEMO_MONGO_URI;
if (!uri) fail('DEMO_MONGO_URI is missing in server/.env. See .env.example');

const db = await mongoose
	.createConnection(uri, { serverSelectionTimeoutMS: 15_000 })
	.asPromise()
	.catch((err) => fail(`Cannot connect to the database: ${err.message}`));
if (db.name.toLowerCase() !== DATABASE)
	fail(`DEMO_MONGO_URI must end in /${DATABASE}, but it names the database "${db.name}"`);

const members = await db.collection('members').countDocuments();
if (members && !process.argv.includes('--reset')) {
	fail(
		`"${db.name}" already has ${members} members. To delete everything and start again: npm run demo:seed -- --reset`,
	);
}
if (members) {
	const collections = await db.listCollections();
	await Promise.all(collections.map(({ name }) => db.collection(name).deleteMany({})));
	console.log(`Deleted the old data of "${db.name}"`);
}
await db.close();

console.log('Writing the sample data. This can take a few minutes on a database far away.');
const api = startApi(PORT, { MONGO_URI: uri });
api.on('exit', () => fail('The API has stopped. Its message is above.'));

// Nobody knows this password: the public demo has no administrator.
await addSampleData(PORT, uri, randomBytes(24).toString('hex')).catch((err) => {
	api.removeAllListeners('exit');
	api.kill();
	fail(`Not complete: ${err.message}\nStart again with: npm run demo:seed -- --reset`);
});

api.removeAllListeners('exit');
api.kill();
console.log('Done. Sample accounts: demo_worker and demo_agent');
