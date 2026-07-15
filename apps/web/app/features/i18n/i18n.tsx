import { useEffect, useRef, useState, type FC, type ReactNode } from 'react';
import { IntlProvider as ReactIntlProvider } from 'react-intl';
import { env } from '@/lib/env';
import { LOCAL_STORAGE } from '@/stores/constants';
import { useConfigStoreActions, useConfigStoreSelector } from '@/stores/config.store';
import { localeDefinitionLoader } from './loader';
import { logger } from '@/lib/logger';
import { defaultLocale } from './constants';

export interface IntlProviderProps {
  children?: ReactNode;
}

export const IntlProvider: FC<IntlProviderProps> = ({ children }) => {
  const configStore = useConfigStoreSelector((s) => ({ locale: s.locale, direction: s.direction }));
  const { setLocale } = useConfigStoreActions();

  const [messages, setMessages] = useState<Record<string, string>>({});
  const requestId = useRef<number>(0);

  useEffect(() => {
    const storedLocale = localStorage?.getItem(LOCAL_STORAGE.LOCALE);
    const storedDirection = localStorage?.getItem(LOCAL_STORAGE.DIRECTION);

    if (storedLocale && storedLocale !== configStore.locale) {
      if (
        storedDirection &&
        storedDirection !== configStore.direction &&
        (storedDirection === 'ltr' || storedDirection === 'rtl')
      ) {
        setLocale(storedLocale, storedDirection);
        return;
      }
      setLocale(storedLocale);
      return;
    }

    const definition = localeDefinitionLoader(configStore.locale);

    if (!definition) {
      if (env.isDevelopment) {
        logger.errorOnce(`[i18n]: No locale definition found for "${configStore.locale}".`);
      }
      return;
    }

    const { file } = definition;

    const id = ++requestId.current;

    async function load() {
      try {
        const module = await file();

        if (id !== requestId.current) {
          return;
        }

        setMessages(module.default);
      } catch (error) {
        logger.errorOnce(`[i18n]: Failed to load locale "${configStore.locale}".`, error);
      }
    }

    void load();
  }, [configStore.locale, configStore.direction]);

  return (
    <ReactIntlProvider
      locale={configStore.locale}
      messages={messages}
      defaultLocale={defaultLocale}
    >
      {children}
    </ReactIntlProvider>
  );
};

if (env.isDevelopment) {
  IntlProvider.displayName = 'IntlProvider';
}
