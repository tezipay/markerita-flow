import { serve } from '@mflow/hono';
import { app, context } from './app.js';

const port = context.config.port;
const logger = context.logger;

serve(app, port, logger);
