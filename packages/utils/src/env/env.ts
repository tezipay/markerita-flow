import { type EnvContext, type EnvParseOptions, parse } from './parse.js';
import { z } from 'zod';

export interface Env {
  <TSchema extends z.ZodTypeAny>(
    key: string,
    schema?: TSchema,
    options?: EnvParseOptions<z.infer<TSchema>>,
    envSource?: EnvContext,
  ): z.infer<TSchema> | undefined;

  /**
   * Current NODE_ENV.
   */
  readonly nodeEnv: string | undefined;

  /**
   * True when NODE_ENV === "development".
   */
  readonly isDevelopment: boolean;

  /**
   * True when NODE_ENV === "production".
   */
  readonly isProduction: boolean;
}

export const env: Env = Object.assign(parse, {
  get isDevelopment() {
    return this.nodeEnv === 'development';
  },
  get isProduction() {
    return this.nodeEnv === 'production';
  },
  get nodeEnv() {
    return parse('NODE_ENV', z.string(), {
      default: 'development',
      required: false,
    });
  },
});
