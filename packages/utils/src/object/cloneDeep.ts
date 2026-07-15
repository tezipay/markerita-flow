import { isDate, isMap, isPlainObject, isRegExp, isSet } from 'es-toolkit';
import { FORBIDDEN_KEYS } from './constants.js';

/**
 * Creates a deep clone of the given value.
 * Recursively copies properties of plain objects, arrays, Dates, RegExps, Maps, and Sets.
 * Filters out forbidden keys (e.g., prototype pollution vectors).
 *
 * @template T - The type of the value being cloned.
 * @param {T} value - The value to deeply clone.
 * @returns {T} A deeply cloned copy of the value.
 */
export function cloneDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(cloneDeep) as T;
  }

  if (isPlainObject(value)) {
    const result: Record<string, unknown> = {};

    for (const key of Object.keys(value)) {
      if (FORBIDDEN_KEYS.has(key)) continue;

      result[key] = cloneDeep(value[key]);
    }

    return result as T;
  }

  if (isDate(value)) {
    return new Date(value.getTime()) as T;
  }

  if (isRegExp(value)) {
    return new RegExp(value) as T;
  }

  if (isMap(value)) {
    return new Map([...value].map(([k, v]) => [cloneDeep(k), cloneDeep(v)])) as T;
  }

  if (isSet(value)) {
    return new Set([...value].map(cloneDeep)) as T;
  }

  return value;
}
