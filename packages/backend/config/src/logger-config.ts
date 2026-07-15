import { Env } from '@mflow/decorators';
import { z } from 'zod';

const logLevelSchema = z.enum(['silent', 'warn', 'error', 'info', 'debug']);
export type LogLevel = z.infer<typeof logLevelSchema>;

const loggerNameSchema = z.enum(['pino', 'winston']);
export type LoggerName = z.infer<typeof loggerNameSchema>;

export class LoggerConfig {
  @Env(logLevelSchema, { default: 'info', required: false })
  readonly logLevel!: LogLevel;

  @Env(loggerNameSchema, { default: 'pino', required: false })
  readonly loggerName!: LoggerName;
}
