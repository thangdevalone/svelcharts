/**
 * Reads a field, also by a path such as `sizes[0].width`, like `get` of lodash. A field whose name is the whole path
 * comes first.
 */
export function get(object: unknown, path: PropertyKey, fallback?: unknown): any {
  if (object == null) return fallback;
  // Nothing in the data of a chart can have this name on purpose.
  const read = (from: any, key: PropertyKey) => (key === '__proto__' ? undefined : from?.[key]);
  let value = read(object, path);
  if (value === undefined && typeof path === 'string' && /[.[]/.test(path)) {
    value = object;
    for (const [part, , quoted] of path.matchAll(/\[(["'])(.*?)\1\]|[^.[\]]+/g)) value = read(value, quoted ?? part);
  }
  return value === undefined ? fallback : value;
}

/** A copy without one of the fields. */
export function omit(object: object, key: string): Record<string, unknown> {
  const { [key]: _, ...others } = object as Record<string, unknown>;
  return others;
}
