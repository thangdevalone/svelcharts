// Ported from Recharts 3.11.3 (MIT), commit c4491f1: test/helper/assertNotNull.ts
export function assertNotNull<T>(item: T): asserts item is NonNullable<T> {
  if (item == null) {
    throw new Error('Unexpected null');
  }
}
