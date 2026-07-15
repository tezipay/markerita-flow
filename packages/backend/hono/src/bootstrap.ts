import { LoggerConfig, ServiceConfig } from '@mflow/config';
import { enumerateRoutes } from '@mflow/decorators';
import { Logger } from '@mflow/logger';
import { z } from 'zod';
import { container, type Constructor } from '@piplup/di3';
import type { Context, Hono, MiddlewareHandler, Next } from 'hono';

export function registerControllers(app: Hono, controllers: Constructor[]): void {
	for (const route of enumerateRoutes(controllers)) {
		let validationMiddleware: MiddlewareHandler = (_: Context, next: Next) => next();
		if (route.validation) {
			validationMiddleware = async (c: Context, next: Next) => {
				try {
					const validationKeys = ['body', 'query', 'params', 'headers', 'cookies'] as const;

					for (const key of validationKeys) {
						// Non-null assertion is safe here because we checked route.validation
						const config = route.validation![key];
						if (config) {
							const rawData = await config.resolver(c);
							config.schema.parse(rawData);
						}
					}

					return next();
				} catch (error: unknown) {
					if (error instanceof z.ZodError) {
						return c.json(
							{
								message: 'Validation failed',
								errors: (z as any).treeifyError ? (z as any).treeifyError(error) : error.format(),
							},
							400,
						);
					}
					throw error;
				}
			};
		}

		const controllerHandler = async (c: Context) => {
			return route.handler(c) as Response;
		};

		switch (route.method) {
			case 'all':
				app.all(route.path, validationMiddleware, controllerHandler);
				break;
			case 'get':
				app.get(route.path, validationMiddleware, controllerHandler);
				break;
			case 'post':
				app.post(route.path, validationMiddleware, controllerHandler);
				break;
			case 'put':
				app.put(route.path, validationMiddleware, controllerHandler);
				break;
			case 'patch':
				app.patch(route.path, validationMiddleware, controllerHandler);
				break;
			case 'delete':
				app.delete(route.path, validationMiddleware, controllerHandler);
				break;
		}
	}
}

function createApplicationContext() {
	container.register(ServiceConfig, {
		useClass: ServiceConfig,
	});
	container.register(LoggerConfig, {
		useClass: LoggerConfig,
	});
	container.register(Logger, {
		useClass: Logger,
	});
	return {
		config: container.get(ServiceConfig),
		logger: container.get(Logger),
	};
}

export function bootstrap(app: Hono, controllers: Constructor[]) {
	const context = createApplicationContext();
	registerControllers(app, controllers);
	return {
		context,
	};
}
