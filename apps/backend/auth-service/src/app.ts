import { bootstrap } from '@mflow/hono';
import { Hono } from 'hono';
import { HealthController } from './router/health/index.js';

const app = new Hono();

const { context } = bootstrap(app, [HealthController]);

app.get('/', (c) => c.text('Hello world!'));

export { app, context };
