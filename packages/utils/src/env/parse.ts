import { snakeCase } from 'es-toolkit/string';
import type { z } from 'zod';

export interface EnvParseOptions<T> {
  /**
   * Explicit environment variable name.
   *
   * If not provided, the supplied key is converted to UPPER_SNAKE_CASE.
   *
   * Example:
   * logLevel → LOG_LEVEL
   */
  name?: string;

  /**
   * Default value used when the environment variable is missing or empty.
   *
   * If provided, this bypasses `required` validation.
   */
  default?: T;

  /**
   * Whether the environment variable is required.
   *
   * If true (default), an error is thrown when the variable is missing
   * and no default is provided.
   */
  required?: boolean;

  deserialize?: (value: string) => T;

  serialize?: (value: T) => string;

  /**
   * Writes the parsed value back to the EnvContext.
   *
   * Useful for normalizing values or populating defaults.
   */
  assign?: boolean;

  /**
   * Marks the variable as sensitive.
   *
   * When true, validation errors will NOT include the raw value
   * in error messages.
   */
  secret?: boolean;

  /**
   * Enables or disables caching.
   *
   * When true (default), the resolved value is computed once
   * and reused on subsequent accesses.
   */
  cache?: boolean;
}

export interface EnvContext {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
}

const defaultEnvSource: EnvContext = {
  get(key) {
    if (typeof import.meta !== 'undefined') {
      const value = (
        import.meta as ImportMeta & {
          env?: Record<string, string | undefined>;
        }
      ).env?.[key];

      if (value !== undefined) {
        return value;
      }
    }

    if (typeof process !== 'undefined') {
      return process.env[key];
    }

    return undefined;
  },
  set(key, value) {
    // import.meta.env is readonly and cannot be modified.
    if (typeof process !== 'undefined') {
      process.env[key] = value;
      return;
    }

    throw new Error('The current environment does not support writing environment variables.');
  },
};

function toEnvName(key: string): string {
  return snakeCase(key).toUpperCase();
}

const cache = new Map<string, unknown>();

function formatError(envName: string, message: string, secret?: boolean) {
  return secret
    ? `Invalid env "${envName}": ${message}`
    : `Invalid env "${envName}" (value hidden): ${message}`;
}

/**
 * Reads, transforms, validates and caches an environment variable.
 *
 * The supplied key is converted to UPPER_SNAKE_CASE by default unless
 * an explicit `name` is provided.
 *
 * @example
 * const port = env("port", z.number(), {
 *   transform: Number,
 * });
 *
 * @example
 * const debug = env("debug", z.boolean(), {
 *   transform: booleanEnv,
 *   default: false,
 * });
 */
export function parse<TSchema extends z.ZodTypeAny>(
  key: string,
  schema?: TSchema,
  options: EnvParseOptions<z.infer<TSchema>> = {},
  envSource: EnvContext = defaultEnvSource,
): z.infer<TSchema> | undefined {
  const envName = options.name ?? toEnvName(key);

  // Cache hit
  if (options.cache !== false && cache.has(envName)) {
    return cache.get(envName) as z.infer<TSchema>;
  }

  // Read env
  const raw = envSource.get(envName);

  const isMissing = raw === undefined || raw === '';

  // Missing handling
  if (isMissing) {
    const defaultValue = options.default;
    if (defaultValue !== undefined) {
      if (options.assign) {
        envSource.set(
          envName,
          typeof options.serialize === 'function'
            ? options.serialize(defaultValue)
            : String(defaultValue),
        );
      }

      if (options.cache !== false) {
        cache.set(envName, defaultValue);
      }

      return defaultValue;
    }

    if (options.required ?? true) {
      throw new Error(`Missing required environment variable: ${envName}`);
    }

    return undefined;
  }

  // From here: raw is guaranteed string
  let value: unknown = raw;

  // Transform
  if (options.deserialize) {
    value = options.deserialize(raw);
  }

  // Schema validation
  if (schema) {
    const result = schema.safeParse(value);

    if (!result.success) {
      const msg = result.error.issues.map((i) => i.message).join(', ');

      throw new Error(formatError(envName, msg, options.secret));
    }

    value = result.data;
  }

  // Cache result
  if (options.cache !== false) {
    cache.set(envName, value);
  }

  return value as z.infer<TSchema>;
}
