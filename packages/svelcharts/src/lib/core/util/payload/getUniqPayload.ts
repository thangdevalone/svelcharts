// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/payload/getUniqPayload.ts

type UniqueFunc<T> = (entry: T) => unknown;

/**
 * This is configuration option that decides how to filter for unique values only:
 *
 * - `false` means "no filter"
 * - `true` means "use recharts default filter"
 * - function means "use return of this function as the default key"
 * @public
 */
export type UniqueOption<T> = boolean | UniqueFunc<T>;

/** Keeps the first entry of each kind. */
function uniqBy<T>(entries: ReadonlyArray<T>, by: UniqueFunc<T>): T[] {
  const seen = new Set<unknown>();
  return entries.filter((entry) => {
    const key = by(entry);
    return !seen.has(key) && seen.add(key);
  });
}

export function getUniqPayload<T>(
  payload: ReadonlyArray<T>,
  option: UniqueOption<T> | undefined,
  defaultUniqBy: UniqueFunc<T>,
): ReadonlyArray<T> {
  if (option === true) {
    return uniqBy(payload, defaultUniqBy);
  }

  if (typeof option === 'function') {
    return uniqBy(payload, option);
  }

  return payload;
}
