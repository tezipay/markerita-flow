import { type ReactNode, createContext, useContext, useMemo, useState } from 'react';
import { cloneDeep } from '@mflow/utils/object';
import { env } from '@mflow/utils/env'

type SetStore<T> = (update: T | ((prev: Readonly<T>) => T)) => void;

export function defineStore<
  TState extends object,
  // oxlint-disable-next-line typescript/no-explicit-any
  TActions extends Record<string, (...args: any[]) => any>
>(name: string, createActions: (set: SetStore<TState>) => TActions) {
  const StoreContext = createContext<TState | null>(null);
  const ActionsContext = createContext<TActions | null>(null);

  if (env.isDevelopment) {
    StoreContext.displayName = `${name}.StoreContext`;
    ActionsContext.displayName = `${name}.ActionsContext`;
  }

  function Provider({ children, initialState }: { children: ReactNode; initialState: Readonly<TState> }) {
    const [store, setStore] = useState<TState>(() => cloneDeep(initialState));

    const set: SetStore<TState> = setStore;

    const actions = useMemo(() => {
      return createActions(set);
    }, []);

    return (
      <ActionsContext.Provider value={actions}>
        <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
      </ActionsContext.Provider>
    );
  }

  if (env.isDevelopment) {
    Provider.displayName = `${name}.Provider`;
  }

  function useStore(): Readonly<TState> {
    const store = useContext(StoreContext);

    if (store === null) {
      throw new Error(`${name}: useStore must be used within <${name}.Provider>.`);
    }

    return store;
  }

  function useSelector(): Readonly<TState>;
  function useSelector<TResult>(
    selector: (state: Readonly<TState>) => Readonly<TResult>,
  ): Readonly<TResult>;

  function useSelector<TResult>(
    selector?: (state: Readonly<TState>) => Readonly<TResult>,
  ): Readonly<TState> | Readonly<TResult> {
    const store = useStore();

    if (selector === undefined) {
      return store;
    }

    return selector(store);
  }

  function useActions(): Readonly<TActions> {
    const actions = useContext(ActionsContext);

    if (actions === null) {
      throw new Error(`${name}: useActions must be used within <${name}.Provider>.`);
    }

    return actions;
  }

  return {
    Provider,
    useActions,
    useSelector,
  };
}
