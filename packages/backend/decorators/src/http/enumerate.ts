import { Constructor, container } from '@piplup/di3';
import { CONTROLLER_SYMBOL, ControllerConstructor } from './controller.js';
import { ROUTES_SYMBOL, RouteMetadata } from './route.js';
import { mergePaths } from '@mflow/utils/router';
import { RouteValidation, VALIDATION_SYMBOL } from './validation.js';

export interface RouteDefinition {
	method: RouteMetadata['method'];
	path: string;
	handler: (...args: unknown[]) => unknown;
	controllerName: string;
	methodName: string | symbol;
	validation?: RouteValidation;
}

export function* enumerateRoutes(controllers: Constructor[]): Generator<RouteDefinition> {
	for (const controllerClass of controllers) {
		const typedClass = controllerClass as unknown as ControllerConstructor;
		const basePath = typedClass[CONTROLLER_SYMBOL];

		// Skip if the class wasn't decorated with @Controller
		if (basePath === undefined) {
			continue;
		}

		// Extract the routing metadata populated by @Get, @Post, etc.
		const metadata = controllerClass[Symbol.metadata];
		const routes = (metadata?.[ROUTES_SYMBOL] as RouteMetadata[]) ?? [];

		if (!routes || routes.length === 0) {
			continue;
		}

		const validations = (metadata?.[VALIDATION_SYMBOL] ?? {}) as Record<
			string | symbol,
			RouteValidation
		>;

		// Retrieve the fully-injected singleton instance from di3.
		// We cast it to a Record so TypeScript allows us to index it dynamically.
		const instance = container.get(controllerClass) as Record<
			string | symbol,
			(...args: unknown[]) => unknown
		>;

		for (const route of routes) {
			const fullPath = mergePaths(basePath, route.path);

			const boundHandler = instance[route.handlerName].bind(instance);

			yield {
				method: route.method,
				path: fullPath,
				handler: boundHandler,
				controllerName: typedClass.name,
				methodName: route.handlerName,
				validation: validations[route.handlerName],
			};
		}
	}
}
