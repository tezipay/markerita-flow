import { env as e } from '@mflow/utils/env';
import { z } from 'zod';

const logLevelSchema = z.enum(['silent', 'warn', 'error', 'info', 'debug']);

export type LogLevel = z.infer<typeof logLevelSchema>;

export const env = {
  get nodeEnv() {
    return e.nodeEnv;
  },
  get isProduction() {
    return e.isProduction;
  },
  get isDevelopment() {
    return e.isDevelopment;
  },
  get logLevel() {
    return e('LOG_LEVEL', logLevelSchema, {
      required: false,
      default: 'info',
    });
  },
} as const;
