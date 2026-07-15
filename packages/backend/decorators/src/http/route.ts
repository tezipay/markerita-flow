export const ROUTES_SYMBOL = Symbol('mflow:routes');

export interface RouteMetadata {
	method: 'get' | 'post' | 'put' | 'delete' | 'patch' | 'all';
	path: string;
	handlerName: string | symbol;
}

// Factory function to create HTTP decorators
function createRouteDecorator(httpMethod: RouteMetadata['method']) {
	return function (path: string = '/') {
		return function (_: Function, context: ClassMethodDecoratorContext) {
			if (context.kind !== 'method') {
				throw new TypeError(`@${httpMethod.toUpperCase()} can only be applied to methods.`);
			}

			// context.metadata is a plain object shared across all decorators on the class
			context.metadata[ROUTES_SYMBOL] ??= [];
			const routes = context.metadata[ROUTES_SYMBOL] as RouteMetadata[];

			// Store the routing info and the name of the method to execute
			routes.push({
				method: httpMethod,
				path,
				handlerName: context.name,
			});
		};
	};
}

export const Get = createRouteDecorator('get');
export const Post = createRouteDecorator('post');
export const Put = createRouteDecorator('put');
export const Delete = createRouteDecorator('delete');
export const Patch = createRouteDecorator('patch');
export const All = createRouteDecorator('all');
