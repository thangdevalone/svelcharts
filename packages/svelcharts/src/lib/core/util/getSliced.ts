// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/getSliced.ts

export function getSliced<T>(arr: ReadonlyArray<T>, startIndex: number, endIndex: number): ReadonlyArray<T> {
  if (!Array.isArray(arr)) {
    return arr;
  }
  return arr.slice(startIndex, endIndex + 1);
}
