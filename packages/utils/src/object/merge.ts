import { FORBIDDEN_KEYS } from './constants.js';
import { cloneDeep } from './cloneDeep.js';
import { isPlainObject } from 'es-toolkit';

function mergeInto(target: unknown, source: unknown): void {
  if (!isPlainObject(target) || !isPlainObject(source)) {
    return;
  }

  for (const key of Object.keys(source)) {
    if (FORBIDDEN_KEYS.has(key)) {
      continue;
    }

    const sourceValue = source[key];
    const targetValue = target[key];

    // Replace arrays
    if (Array.isArray(sourceValue)) {
      target[key] = cloneDeep(sourceValue);
      continue;
    }

    // Merge only plain objects
    if (isPlainObject(targetValue) && isPlainObject(sourceValue)) {
      mergeInto(targetValue, sourceValue);
      continue;
    }

    target[key] = cloneDeep(sourceValue);
  }
}

/**
 * Deeply merges properties of a source object into a clone of the target object.
 * Arrays in the target will be completely replaced by arrays in the source.
 *
 * @template T - The type of the target object.
 * @param {T} target - The destination object.
 * @param {Partial<T>} source - The source object containing properties to merge.
 * @returns {T} A new object representing the merged result.
 */
export function merge<T extends object>(target: T, source: Partial<T>): T {
  const result = cloneDeep(target);

  mergeInto(result, source);

  return result;
}
