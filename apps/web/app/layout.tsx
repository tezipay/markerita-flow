import '@/tailwind.css';
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router';
import { compose, provider } from '@mflow/react-store';
import { RootStoreProvider } from '@/stores/root.store';
import { ConfigStoreProvider, useConfigStoreSelector } from '@/stores/config.store';
import { defaultDirection, defaultLocale, IntlProvider } from '@/features/i18n';
import { env } from '@/lib/env';

function LayoutComponent({ children }: { children: React.ReactNode }) {
  const configStore = useConfigStoreSelector((s) => ({ locale: s.locale, direction: s.direction }));
  return (
    <html lang={configStore.locale} dir={configStore.direction}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {env.isDevelopment ? <script src="/static/react-scan.min.js?v=1.0.0" /> : null}
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export const Layout = compose(
  provider(RootStoreProvider, {
    initialState: {
      isInitialized: false,
      isLoading: false,
    },
  }),
  provider(ConfigStoreProvider, {
    initialState: {
      locale: defaultLocale,
      direction: defaultDirection,
    },
  }),
  provider(IntlProvider),
)(LayoutComponent);
