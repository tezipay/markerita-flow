import { Constructor, container, DuplicateProviderError } from '@piplup/di3';

export const CONTROLLER_SYMBOL = Symbol('mflow:http:controller');

export type ControllerConstructor<T = any> = Constructor<T> & {
	[CONTROLLER_SYMBOL]?: string;
	name: string;
};

export function Controller(prefix: string = '/') {
	return function <T extends Constructor>(value: T, context: ClassDecoratorContext<T>) {
		if (context.kind !== 'class') {
			throw new TypeError('@Controller can only be applied to classes.');
		}

		(value as unknown as ControllerConstructor)[CONTROLLER_SYMBOL] = prefix;

		context.addInitializer(function () {
			try {
				// oxlint-disable-next-line typescript/no-this-alias
				const self = this;
				container.register(self, { useClass: self });
			} catch (error: unknown) {
				if (!(error instanceof DuplicateProviderError)) {
					throw error;
				}
			}
		});
	};
}
