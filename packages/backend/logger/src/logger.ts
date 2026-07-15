import { AbstractLogger, type LogMeta } from './logger.abstract.js';
import { PinoLogger } from './pino/logger.js';
import { WinstonLogger } from './winston/logger.js';
import { Inject } from '@piplup/di3';
import { LoggerConfig, ServiceConfig } from '@mflow/config';
import type { LoggerInstanceConfig } from './types.js';

export class Logger extends AbstractLogger {
  private logger?: AbstractLogger;

  @Inject(LoggerConfig)
  accessor loggerConfig!: LoggerConfig;

  @Inject(ServiceConfig)
  accessor serviceConfig!: ServiceConfig;

  private getLogger(): AbstractLogger {
    if (!this.logger) {
      const config: LoggerInstanceConfig = {
        isDevelopment: this.serviceConfig.isDevelopment,
        logLevel: this.loggerConfig.logLevel,
        loggerName: this.loggerConfig.loggerName,
        serviceName: this.serviceConfig.serviceName,
      };

      this.logger =
        config.loggerName === 'winston' ? new WinstonLogger(config) : new PinoLogger(config);
    }

    return this.logger;
  }

  error(message: string, meta?: LogMeta): void {
    this.getLogger().error(message, meta);
  }

  warn(message: string, meta?: LogMeta): void {
    this.getLogger().warn(message, meta);
  }

  info(message: string, meta?: LogMeta): void {
    this.getLogger().info(message, meta);
  }

  debug(message: string, meta?: LogMeta): void {
    this.getLogger().debug(message, meta);
  }
}
