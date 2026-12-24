import { randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inject } from 'vitest';

// Runs before each test file is imported. Every file gets its own empty database.
process.env.MONGO_URI = `${inject('mongoUri')}wonback-${randomUUID()}`;
process.env.SECRET_TOKEN = randomUUID() + randomUUID();
process.env.UPLOAD_DIR = mkdtempSync(join(tmpdir(), 'wonback-uploads-'));
process.env.EVIDENCE_DIR = mkdtempSync(join(tmpdir(), 'wonback-evidences-'));
