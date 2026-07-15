import { env } from "@/lib/env";
import { localeDefinitions } from "./definitions";
import type { Locale } from "./types";
import { logger } from "@/lib/logger";
import { defaultLocale } from "./constants";

export function localeDefinitionLoader(locale?: Locale) {
  const resolvedLocale = locale ?? defaultLocale;

  let definition = localeDefinitions.get(resolvedLocale);

  if (!definition) {
    if (env.isDevelopment) {
      logger.warnOnce(
        `[i18n]: Locale "${resolvedLocale}" is not registered. Using fallback "${defaultLocale}".`,
      );
    }

    definition = localeDefinitions.get(defaultLocale);
  }

  if (!definition && env.isDevelopment) {
    logger.warnOnce(
      `[i18n]: Fallback locale "${defaultLocale}" is also not registered.`,
    );
  }

  return definition;
}
