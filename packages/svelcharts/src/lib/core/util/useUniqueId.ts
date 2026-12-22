// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/useUniqueId.ts (the parts that need no React)

export type WithoutId<T> = Omit<T, 'id'>;
