export type LogMeta = Record<string, unknown>;

export abstract class AbstractLogger {
  abstract error(message: string, meta?: LogMeta): void;
  abstract warn(message: string, meta?: LogMeta): void;
  abstract info(message: string, meta?: LogMeta): void;
  abstract debug(message: string, meta?: LogMeta): void;
}
