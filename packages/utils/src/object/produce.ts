// oxlint-disable typescript/no-explicit-any
import { isPlainObject } from 'es-toolkit';


// Only plain objects and arrays can be wrapped in a draft proxy.
// Primitives, class instances, Sets, Maps, etc. are left untouched.
function isProxyable(target: any) {
  return Array.isArray(target) || isPlainObject(target);
}

/**
 * Lazily creates a shallow copy of `target` the first time it is mutated
 * (copy-on-write). Subsequent calls return the same copy so all mutations
 * accumulate on a single object rather than creating redundant clones.
 *
 * `copies` is a shared Map that acts as the write-buffer for the current
 * produce call — every modified node ends up in here.
 */
function getCopy(copies: Map<any, any>, target: any) {
  if (!copies.has(target)) {
    // Shallow-clone: nested objects are still shared until they themselves
    // are mutated, which is what enables structural sharing.
    copies.set(target, Array.isArray(target) ? [...target] : { ...target });
  }
  return copies.get(target);
}

/**
 * Recursively walks the state tree after the recipe has run and assembles
 * the final immutable result using structural sharing:
 *
 * - If a node was mutated, `copies` contains its shallow clone. Recurse
 *   into it so its children are also finalized.
 * - If a node was NOT mutated but one of its descendants was, we need a
 *   new object at this level too (otherwise the old reference would still
 *   point at the original, unmodified children). We clone it and only mark
 *   `hasChanges` when a child's reference actually changed.
 * - If neither the node nor any of its descendants changed, we return the
 *   original reference as-is — this is the "structural sharing" guarantee.
 */
function finalize<U>(copies: Map<any, any>, state: U): U {
  // Primitives and non-plain objects pass through unchanged.
  if (!isProxyable(state)) {
    return state;
  }

  // This node was directly mutated — finalize its children in-place and
  // return the copy (not the original).
  if (copies.has(state)) {
    const copy = copies.get(state);
    for (const key of Object.keys(copy)) {
      copy[key] = finalize(copies, copy[key]);
    }
    return copy as U;
  }

  // This node was NOT directly mutated, but we still need to check if any
  // of its children changed so we can bubble up a new reference when needed.
  let hasChanges = false;
  const clonedState: any = Array.isArray(state) ? [] : {};

  for (const key of Object.keys(state as object)) {
    const originalValue = (state as any)[key];
    const finalizedValue = finalize(copies, originalValue);
    if (originalValue !== finalizedValue) {
      // A descendant changed, so this level must also produce a new object.
      hasChanges = true;
    }
    clonedState[key] = finalizedValue;
  }

  // Return a new object only when at least one child reference changed;
  // otherwise hand back the original to preserve identity (===).
  return hasChanges ? clonedState : state;
}

/**
 * Wraps `target` in an ES Proxy that intercepts all reads and writes.
 *
 * Design: copy-on-write
 *   Reads are forwarded to the original object (or its copy if one exists).
 *   Writes (set / deleteProperty) first clone the target via `getCopy` and
 *   then apply the change to the clone, leaving the original untouched.
 *
 * Design: lazy deep proxying
 *   We do NOT eagerly proxy the entire tree upfront. Instead, nested objects
 *   are wrapped in a proxy on first access (`get` trap). This keeps overhead
 *   proportional to what the recipe actually touches.
 *
 * Design: proxy cache (`proxies` map)
 *   Accessing the same nested object multiple times always returns the same
 *   proxy instance, avoiding redundant Proxy allocations and ensuring that
 *   identity comparisons inside the recipe work correctly.
 */
function createProxy<U extends object>(
  copies: Map<any, any>,
  proxies: Map<any, any>,
  mutated: { value: boolean }, // boxed boolean so mutations inside traps are visible to produce()
  target: U
): U {
  // Non-proxiable values (primitives, class instances, …) are returned as-is.
  if (!isProxyable(target)) {
    return target;
  }

  // Return the cached proxy if we've already wrapped this object, so that
  // `draft.a === draft.a` remains true inside the recipe.
  if (proxies.has(target)) {
    return proxies.get(target);
  }

  const proxy = new Proxy(target as any, {
    // Intercept `delete draft.prop` — clone the object first, then delete
    // from the clone so the original is never modified.
    deleteProperty(obj, prop) {
      mutated.value = true;
      const copy = getCopy(copies, obj);
      return Reflect.deleteProperty(copy, prop);
    },

    // Intercept property reads. Always read from the copy if one exists
    // (so previously written values are visible), otherwise from the original.
    // Return a proxy for any nested plain object/array so mutations deep in
    // the tree are also intercepted.
    get(obj, prop) {
      // Prefer the copy so that previously set values are visible on read.
      const currentTarget = copies.get(obj) ?? obj;
      const value = Reflect.get(currentTarget, prop);

      // Nested proxy for deep property access
      if (isProxyable(value)) {
        return createProxy(copies, proxies, mutated, value);
      }
      return value;
    },

    // Needed so that Object.getOwnPropertyDescriptor() inside the recipe
    // reflects the copy's current shape, not the stale original.
    getOwnPropertyDescriptor(obj, prop) {
      const currentTarget = copies.get(obj) ?? obj;
      return Reflect.getOwnPropertyDescriptor(currentTarget, prop);
    },

    // Intercept `in` operator so it reads from the copy when available.
    has(obj, prop) {
      const currentTarget = copies.get(obj) ?? obj;
      return Reflect.has(currentTarget, prop);
    },

    // Intercept Object.keys() / for…in so deleted/added keys are correct.
    ownKeys(obj) {
      const currentTarget = copies.get(obj) ?? obj;
      return Reflect.ownKeys(currentTarget);
    },

    // Intercept `draft.prop = value` — clone the object first, then write
    // to the clone. Always return true (required by the Proxy spec for `set`).
    set(obj, prop, value) {
      mutated.value = true;
      const copy = getCopy(copies, obj);
      Reflect.set(copy, prop, value);
      return true;
    }
  });

  // Cache so repeated access to the same object returns the same proxy.
  proxies.set(target, proxy);
  return proxy;
}


/**
 * A lightweight alternative to immer's `produce` function.
 * It allows you to safely mutate a draft object, producing a new immutable state
 * using structural sharing. Unmodified nodes retain their original references.
 *
 * @template T - The type of the state object.
 * @param baseState - The original state to draft from.
 * @param recipe - A function that receives a draft state to mutate.
 * If you explicitly return a new object from the recipe, it completely replaces the state.
 * @returns The next immutable state.
 *
 * @example
 * ```ts
 * const baseState = { user: { name: 'Alice' }, status: 'active' };
 *
 * const nextState = produce(baseState, draft => {
 *   draft.user.name = 'Bob'; // Mutate the draft directly
 * });
 *
 * console.log(nextState.user.name); // 'Bob'
 * console.log(baseState.user.name); // 'Alice'
 *
 * // unmodified sibling references are preserved (structural sharing)
 * console.log(nextState === baseState); // false
 * console.log(nextState.status === baseState.status); // true
 * ```
 */
// Overload 1: curried form — produce(recipe) returns a reusable updater function.
export function produce<T extends object>(
  recipe: (draft: T) => T | undefined
): (baseState: T) => T;
// Overload 2: direct form — produce(baseState, recipe) returns the next state immediately.
export function produce<T extends object>(
  baseState: T,
  recipe: (draft: T) => T | undefined
): T;
export function produce<T extends object>(
  arg1: T | ((draft: T) => T | undefined),
  arg2?: (draft: T) => T | undefined
): T | ((baseState: T) => T) {
  // Curried form: produce(recipe) → (state) => nextState
  // Useful for creating reusable updaters, e.g. as Redux reducers.
  if (typeof arg1 === 'function') {
    const recipe = arg1 as (draft: T) => T | undefined;
    return function (baseState: T): T {
      return produce(baseState, recipe);
    };
  }

  const baseState = arg1 as T;
  const recipe = arg2 as (draft: T) => T | undefined;

  // copies  — write-buffer: maps original object → its shallow clone (created on first write)
  // proxies — proxy cache:  maps original object → its draft Proxy (created on first access)
  // mutated — boxed flag:   set to true the moment any set/delete trap fires
  const copies = new Map<any, any>();
  const proxies = new Map<any, any>();
  const mutated = { value: false };

  // Hand the recipe a fully transparent draft proxy of the base state.
  const draft = createProxy(copies, proxies, mutated, baseState);
  const result = recipe(draft);

  // If a completely new state was returned, use that (immer behavior)
  if (result !== undefined) {
    return result as T;
  }

  // If nothing was mutated, return the exact original reference (immer behavior)
  if (!mutated.value) {
    return baseState;
  }

  // Traverse and build the structurally shared final object
  return finalize(copies, baseState);
}
