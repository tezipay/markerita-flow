import { defineStore } from '@mflow/react-store';
import { produce } from '@mflow/utils/object'
import { CONFIG_STORE, LOCAL_STORAGE } from './constants';
import type { Direction, Locale } from '@/features/i18n';

type ConfigStoreState = {
  locale: Locale
  direction: Direction
};

type ConfigStoreActions = {
  setLocale: (locale: Locale, direction?: Direction) => void
};

export const {
  Provider: ConfigStoreProvider,
  useActions: useConfigStoreActions,
  useSelector: useConfigStoreSelector
} = defineStore<ConfigStoreState, ConfigStoreActions>(CONFIG_STORE, (set) => ({
  setLocale(locale, direction) {
    set(produce(store => {
      store.locale = locale;
      if (direction) {
        store.direction = direction
      }

      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LOCAL_STORAGE.LOCALE, locale)
        if (direction) {
          localStorage.setItem(LOCAL_STORAGE.DIRECTION, direction)
        }
      }
    }))
  },
}));
