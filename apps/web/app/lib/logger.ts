import { env, type LogLevel } from './env';

type LogMessage = string | undefined;
type LogMeta = any;

const logLevelPriority: Record<LogLevel, number> = {
  silent: 0,
  error: 1,
  warn: 2,
  info: 3,
  debug: 4,
};

const logMethods: Record<
  Exclude<LogLevel, 'silent'>,
  (message: string, meta?: LogMeta) => void
> = {
  error: console.error,
  warn: console.warn,
  info: console.info,
  debug: console.debug,
};

const loggedMessages = new Set<string>();

function method(
  level: Exclude<LogLevel, 'silent'>,
  message: LogMessage,
  meta?: LogMeta,
): void {
  if (message === undefined) {
    return;
  }

  const currentLevel = env.logLevel ?? 'info';

  if (currentLevel === 'silent') {
    return;
  }

  if (logLevelPriority[level] > logLevelPriority[currentLevel]) {
    return;
  }

  const log = logMethods[level];

  if (meta) {
    log(message, meta);
  } else {
    log(message);
  }
}

function methodOnce(
  level: Exclude<LogLevel, 'silent'>,
  message: LogMessage,
  meta?: LogMeta,
): void {
  if (message === undefined) {
    return;
  }

  if (loggedMessages.has(message)) {
    return;
  }

  loggedMessages.add(message);
  method(level, message, meta);
}

export const logger = {
  error(message: LogMessage, meta?: LogMeta): void {
    method('error', message, meta);
  },

  warn(message: LogMessage, meta?: LogMeta): void {
    method('warn', message, meta);
  },

  info(message: LogMessage, meta?: LogMeta): void {
    method('info', message, meta);
  },

  debug(message: LogMessage, meta?: LogMeta): void {
    method('debug', message, meta);
  },

  errorOnce(message: LogMessage, meta?: LogMeta): void {
    methodOnce('error', message, meta);
  },

  warnOnce(message: LogMessage, meta?: LogMeta): void {
    methodOnce('warn', message, meta);
  },

  infoOnce(message: LogMessage, meta?: LogMeta): void {
    methodOnce('info', message, meta);
  },

  debugOnce(message: LogMessage, meta?: LogMeta): void {
    methodOnce('debug', message, meta);
  },

  clearOnce(message?: string): void {
    if (message === undefined) {
      loggedMessages.clear();
      return;
    }

    loggedMessages.delete(message);
  },
} as const;
