import { randomUUID } from 'node:crypto';
import { inject } from 'vitest';

// Runs before each test file is imported. Every file gets its own empty database.
process.env.MONGO_URI = `${inject('mongoUri')}wonback-${randomUUID()}`;
process.env.SECRET_TOKEN = randomUUID() + randomUUID();
