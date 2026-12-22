import { BROWSER } from 'esm-env';
import { untrack } from 'svelte';

/**
 * Creates deriveds that belong to the chart rather than to whichever component happens to ask for them first.
 * Without this, destroying that component leaves the deriveds frozen on their last value.
 *
 * Returns the created value and a function that stops it.
 */
export function own<T>(create: () => T): [T, () => void] {
  // On the server the compiler turns $effect.root into a no-op that never calls back.
  if (!BROWSER) return [untrack(create), () => {}];
  let value!: T;
  const stop = $effect.root(() => {
    value = untrack(create);
  });
  return [value, stop];
}

/**
 * Wraps the function of a `$derived.by` so that an equal result keeps its previous identity, which stops the update
 * from spreading. Replaces the `resultEqualityCheck` option of reselect.
 */
export function stable<T>(isEqual: (a: T, b: T) => boolean, compute: () => T): () => T {
  let previous: { value: T } | undefined;
  return () => {
    const next = compute();
    if (previous === undefined || !isEqual(previous.value, next)) previous = { value: next };
    return previous.value;
  };
}
