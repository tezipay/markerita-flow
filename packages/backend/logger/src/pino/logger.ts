import { AbstractLogger, type LogMeta } from '../logger.abstract.js';
import pino, { type Logger as PinoInstance } from 'pino';
import type { LoggerInstanceConfig } from '../types.js';

export class PinoLogger extends AbstractLogger {
  private readonly logger: PinoInstance;

  constructor(readonly config: LoggerInstanceConfig) {
    super();
    this.logger = pino({
      base: {
        service: config.serviceName,
      },

      level: config.logLevel,

      transport:
        config.isDevelopment && config.logLevel !== 'silent'
          ? {
              options: {
                colorize: true,
                ignore: 'pid,hostname',
                translateTime: 'SYS:standard',
              },
              target: 'pino-pretty',
            }
          : undefined,
    });
  }

  error(message: string, meta?: LogMeta): void {
    this.logger.error(meta ?? {}, message);
  }

  warn(message: string, meta?: LogMeta): void {
    this.logger.warn(meta ?? {}, message);
  }

  info(message: string, meta?: LogMeta): void {
    this.logger.info(meta ?? {}, message);
  }

  debug(message: string, meta?: LogMeta): void {
    this.logger.debug(meta ?? {}, message);
  }
}
