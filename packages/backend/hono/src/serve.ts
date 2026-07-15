import { serve as nodeServe } from '@hono/node-server';
import { Logger } from '@mflow/logger';
import { Hono } from 'hono';

export function serve(app: Hono, port: number, logger: Logger) {
	const server = nodeServe({
		fetch: app.fetch,
		port,
	});

	const shutdown = (signal: string): void => {
		logger.info(`Received ${signal}. Shutting down gracefully...`);

		server.close((error) => {
			if (error instanceof Error) {
				logger.error(`Error while shutting down server: ${error.message}`);
				process.exitCode = 1;
				return;
			}

			logger.info('Server stopped gracefully');
			process.exitCode = 0;
		});
	};

	process.once('SIGTERM', () => shutdown('SIGTERM'));
	process.once('SIGINT', () => shutdown('SIGINT'));
}
