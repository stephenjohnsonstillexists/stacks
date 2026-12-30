import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as schema from './schema';

const databaseUrl = process.env.DATABASE_URL ?? 'file:./data/stacks.db';

if (databaseUrl.startsWith('file:')) {
	const filePath = databaseUrl.replace(/^file:/, '');
	mkdirSync(dirname(filePath), { recursive: true });
}

export const client = createClient({
	url: databaseUrl
});

export const db = drizzle(client, { schema });
