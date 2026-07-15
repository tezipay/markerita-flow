// @ts-check
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	dialect: 'postgresql',
	schema: './src/index.postgres.ts',
	out: './drizzle/postgres',
});
