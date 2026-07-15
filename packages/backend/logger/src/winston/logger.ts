import { AbstractLogger, type LogMeta } from '../logger.abstract.js';
import type { LoggerInstanceConfig } from '../types.js';
import winston from 'winston';

export class WinstonLogger extends AbstractLogger {
  private readonly logger: winston.Logger;

  constructor(readonly config: LoggerInstanceConfig) {
    super();

    const isSilent = config.logLevel === 'silent';

    this.logger = winston.createLogger({
      defaultMeta: {
        service: config.serviceName,
      },

      format:
        config.isDevelopment && !isSilent
          ? winston.format.combine(
              winston.format.colorize(),
              winston.format.timestamp({ format: 'HH:mm:ss' }),
              winston.format.errors({ stack: true }),
              winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
                const metaStr = Object.keys(meta).length
                  ? `\nMETA: ${JSON.stringify(meta, null, 2)}`
                  : '';

                return `${timestamp} ${level}: ${stack || message}${metaStr}`;
              }),
            )
          : winston.format.combine(
              winston.format.timestamp(),
              winston.format.errors({ stack: true }),
              winston.format.json(),
            ),

      level: isSilent ? 'error' : config.logLevel,
      silent: isSilent,
      transports: isSilent ? [] : [new winston.transports.Console()],
    });
  }

  error(message: string, meta?: LogMeta): void {
    this.logger.error(message, meta);
  }

  warn(message: string, meta?: LogMeta): void {
    this.logger.warn(message, meta);
  }

  info(message: string, meta?: LogMeta): void {
    this.logger.info(message, meta);
  }

  debug(message: string, meta?: LogMeta): void {
    this.logger.debug(message, meta);
  }
}
