import get from 'es-toolkit/compat/get';

type Criterion<T> = ((item: T) => unknown) | PropertyKey;

/** What cannot be compared goes to the end, in this order. */
const getRank = (value: unknown) => {
  if (typeof value === 'symbol') return 1;
  if (value === null) return 2;
  if (value === undefined) return 3;
  return Number.isNaN(value) ? 4 : 0;
};

/** Returns a sorted copy, like `sortBy` of lodash with a single criterion. Equal items keep their order. */
export function sortBy<T>(items: readonly T[] | null | undefined, criterion: Criterion<T>): T[] {
  if (!items) return [];
  const read = typeof criterion === 'function' ? criterion : (item: T) => get(item, criterion);
  return items
    .map((item) => ({ item, key: read(item) }))
    .sort(({ key: a }, { key: b }) => {
      if (a === b) return 0;
      const [rankA, rankB] = [getRank(a), getRank(b)];
      if (rankA || rankB) return rankA - rankB;
      return (a as number) < (b as number) ? -1 : (a as number) > (b as number) ? 1 : 0;
    })
    .map(({ item }) => item);
}
