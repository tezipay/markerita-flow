export type LoggerInstanceConfig = {
  /**
   * Service identifier used for structured logs.
   *
   * Mapped from `process.env.SERVICE_NAME`.
   * @see `service-config.ts` in `@mflow/config`.
   */
  serviceName: string;

  /**
   * Minimum log level used by the logger.
   *
   * Mapped from `process.env.LOG_LEVEL`.
   * @see `logger-config.ts` in `@mflow/config`.
   */
  logLevel: 'silent' | 'warn' | 'error' | 'info' | 'debug';

  /**
   * Current runtime environment.
   *
   * Mapped from `process.env.NODE_ENV === 'development'`.
   * @see `service-config.ts` in `@mflow/config`.
   */
  isDevelopment: boolean;

  /**
   * Logger implementation to use.
   *
   * Determines which logging backend is instantiated by the logger.
   * Supported implementations are `pino` and `winston`.
   */
  loggerName: 'pino' | 'winston';
};
