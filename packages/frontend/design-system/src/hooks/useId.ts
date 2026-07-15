import { useId as useReactId } from 'react'

/**
 * Returns a stable unique ID for the component.
 *
 * If an `overrideId` is provided, it is returned as-is. Otherwise, a
 * React-generated stable ID is used.
 *
 * This is useful for creating accessible relationships between form
 * elements (e.g. `label` ↔ `input`) while still allowing consumers to
 * provide their own ID when needed.
 *
 * @param overrideId - An optional ID to use instead of the generated one.
 * @returns The provided ID or a stable React-generated ID.
 */
export function useId(overrideId?: string) {
  const reactId = useReactId()
  return overrideId ?? reactId
}
