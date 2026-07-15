import type { z } from 'zod';

export const VALIDATION_SYMBOL = Symbol('mflow:http:validation');

export type ResolverFn = (...args: unknown[]) => unknown | Promise<unknown>;

export interface ValidationConfig {
	schema: z.ZodType;
	resolver: ResolverFn;
}

export interface RouteValidation {
	body?: ValidationConfig;
	query?: ValidationConfig;
	params?: ValidationConfig;
	headers?: ValidationConfig;
	cookies?: ValidationConfig;
}

function createValidationDecorator(type: keyof RouteValidation) {
	return function (schema: z.ZodType, resolver: ResolverFn) {
		return function <This, Args extends unknown[], Return>(
			_value: (this: This, ...args: Args) => Return,
			context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Return>,
		) {
			if (context.kind !== 'method') {
				// Capitalize the first letter for the error message (e.g., @Body)
				const decoratorName = type.charAt(0).toUpperCase() + type.slice(1);
				throw new TypeError(`@${decoratorName} can only be applied to methods.`);
			}

			context.metadata[VALIDATION_SYMBOL] ??= {};

			const classValidation = context.metadata[VALIDATION_SYMBOL] as Record<
				string | symbol,
				RouteValidation
			>;

			classValidation[context.name] ??= {};

			// Store both the Zod schema and the framework-specific extractor
			classValidation[context.name][type] = { schema, resolver };
		};
	};
}

export const Body = createValidationDecorator('body');
export const Query = createValidationDecorator('query');
export const Params = createValidationDecorator('params');
export const Headers = createValidationDecorator('headers');
export const Cookies = createValidationDecorator('cookies');
