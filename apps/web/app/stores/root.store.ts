import { defineStore } from '@mflow/react-store';
import { produce } from '@mflow/utils/object'
import { ROOT_STORE } from './constants';

type RootStoreState = {
  isInitialized: boolean
  isLoading: boolean
};

type RootStoreActions = {
  setIsInitialized: () => void
  setIsLoading: (isLoading: boolean) => void
};

export const {
  Provider: RootStoreProvider,
  useActions: useRootStoreActions,
  useSelector: useRootStoreSelector
} = defineStore<RootStoreState, RootStoreActions>(ROOT_STORE, (set) => ({
  setIsInitialized() {
    set(produce(store => {
      store.isInitialized = true
    }))
  },
  setIsLoading(isLoading) {
    set(produce(store => {
      store.isLoading = isLoading
    }))
  },
}));
