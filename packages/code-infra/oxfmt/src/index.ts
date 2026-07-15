import type { OxfmtConfig } from 'oxfmt';

export const createOxFmtConfig = (overrides: OxfmtConfig = {}): OxfmtConfig => {
  const config: OxfmtConfig = {
    arrowParens: 'always',
    endOfLine: 'lf',
    ignorePatterns: [
      'pnpm-lock.yaml',
      '**/pnpm-lock.yaml',
      'node_modules',
      '**/node_modules',
      '.turbo',
      '**/.turbo',
      '**/.react-router',
      '**/public/**/*.js'
    ],
    printWidth: 100,
    quoteProps: 'as-needed',
    singleQuote: true,
    tabWidth: 2,
    useTabs: true,
    ...overrides,
  };
  return config;
};
