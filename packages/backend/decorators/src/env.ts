import type { z } from 'zod';
import { env, type EnvContext, type EnvParseOptions } from '@mflow/utils/env';

/**
 * Per-instance cache.
 */
const cacheMap = new WeakMap<object, Map<PropertyKey, unknown>>();

function getCache(instance: object): Map<PropertyKey, unknown> {
	let map = cacheMap.get(instance);

	if (!map) {
		map = new Map();
		cacheMap.set(instance, map);
	}

	return map;
}

export function Env<TSchema extends z.ZodTypeAny>(
	schema?: TSchema,
	options: EnvParseOptions<z.infer<TSchema>> = {},
	envSource?: EnvContext,
) {
	return function <This, Value extends z.infer<TSchema> | undefined>(
		initialValue: Value,
		context: ClassFieldDecoratorContext<This, Value>,
	): void {
		if (context.kind !== 'field') {
			throw new TypeError('@Env can only be applied to a field.');
		}

		if (initialValue !== undefined) {
			throw new TypeError(`@Env("${String(context.name)}") cannot have an initializer.`);
		}

		const key = context.name;
		const envKey = String(key);

		context.addInitializer(function (this: This) {
			const instance = this as object;
			const cache = getCache(instance);

			Object.defineProperty(instance, key, {
				configurable: false,
				enumerable: true,

				get() {
					if (options.cache !== false && cache.has(key)) {
						return cache.get(key);
					}

					const value = env(
						envKey,
						schema,
						{
							...options,
							cache: false,
						},
						envSource,
					);

					if (options.cache !== false) {
						cache.set(key, value);
					}

					return value;
				},

				set() {
					throw new TypeError(`Cannot assign to @Env property "${String(key)}".`);
				},
			});
		});
	};
}

export { env };
