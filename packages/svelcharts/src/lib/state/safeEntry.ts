/** Fields of a data entry that a shape takes as CSS, and with which a browser can load something. */
const fields = [
  'style',
  'fill',
  'stroke',
  'color',
  'filter',
  'mask',
  'cursor',
  'clipPath',
  'clip-path',
  'markerStart',
  'marker-start',
  'markerMid',
  'marker-mid',
  'markerEnd',
  'marker-end',
];

/** `url(#gradient)` is something in the page. A backslash could hide any of the others. */
const canLoad = (css: string) => /\\|url\(|image\(|image-set\(|src\(/i.test(css.replace(/url\(\s*["']?#[^)]*\)/gi, ''));

const isUnsafe = (value: unknown): boolean =>
  typeof value === 'string'
    ? canLoad(value)
    : typeof value === 'object' && value !== null && Object.values(value).some((part) => isUnsafe(part));

/**
 * Data often comes from other people. An entry may colour its shape, but it must not make the browser of the reader ask
 * another server for something. Returns the very same entry when there is nothing to leave out.
 */
export function toSafeEntry<T>(entry: T): T {
  if (typeof entry !== 'object' || entry === null) return entry;
  let result = entry as Record<string, unknown>;
  for (const field of fields) {
    const value = result[field];
    if (value === undefined || !isUnsafe(value)) continue;
    if (result === entry) result = { ...result };
    delete result[field];
  }
  return result as T;
}

/** The same for all entries, and the very same list when there is nothing to leave out. */
export function toSafeEntries<T extends readonly unknown[]>(entries: T): T {
  const result = entries.map(toSafeEntry);
  return result.some((entry, i) => entry !== entries[i]) ? (result as unknown as T) : entries;
}
