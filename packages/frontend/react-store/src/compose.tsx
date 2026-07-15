import {
  type ComponentProps,
  type ComponentType,
  type ReactNode,
  createElement,
  memo
} from "react";
import { env } from '@mflow/utils/env'

// oxlint-disable-next-line typescript/no-explicit-any
type AnyComponent = ComponentType<any>;

type ProviderDefinition<P extends AnyComponent> = Readonly<{
  Provider: P;
  props: Omit<ComponentProps<P>, "children">;
}>;

export function provider<P extends AnyComponent>(
  Provider: P,
): ProviderDefinition<P>;

export function provider<P extends AnyComponent>(
  Provider: P,
  props: Omit<ComponentProps<P>, "children">,
): ProviderDefinition<P>;

export function provider<P extends AnyComponent>(
  Provider: P,
  props?: Omit<ComponentProps<P>, "children">,
): ProviderDefinition<P> {
  return {
    Provider,
    props: (props ?? {}) as Omit<ComponentProps<P>, "children">,
  };
}

export function compose(
  ...providers: Readonly<Array<ProviderDefinition<AnyComponent>>>
) {
  return function <P extends object>(
    Component: ComponentType<P>,
  ): ComponentType<P> {
    const Compose = memo(function Compose(props: P) {
      // oxlint-disable-next-line no-shadow
      return providers.reduceRight<ReactNode>((children, provider) => {
        return createElement(
          provider.Provider,
          provider.props,
          children,
        );
      }, createElement(Component, props));
    });

    if (env.isDevelopment) {
      Compose.displayName = `compose(${Component.displayName ?? Component.name ?? "Component"
        })`;
    }

    return Compose as ComponentType<P>;
  };
}
