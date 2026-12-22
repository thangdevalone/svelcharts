// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/DataUtils.ts

export const isNan = (value: unknown): value is number => typeof value === 'number' && Number.isNaN(value);

export const isNumber = (value: unknown): value is number =>
  (typeof value === 'number' || value instanceof Number) && !isNan(value);
