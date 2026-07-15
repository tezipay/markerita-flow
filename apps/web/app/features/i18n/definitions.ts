import type { Direction, Locale } from './types';

export type LocaleDefinition = Readonly<{
  direction: Direction;
  file: () => Promise<{ default: Record<string, string> }>;
}>;

export const localeDefinitions = new Map<Locale, LocaleDefinition>([
  [
    'en',
    {
      direction: 'ltr',
      async file() {
        return import('@/locales/en.json');
      },
    },
  ],
]);
