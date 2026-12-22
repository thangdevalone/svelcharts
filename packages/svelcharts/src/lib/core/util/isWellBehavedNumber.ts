// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/isWellBehavedNumber.ts

export function isWellBehavedNumber(n: unknown): n is number {
  return Number.isFinite(n);
}

export function isPositiveNumber(n: unknown): n is number {
  return typeof n === 'number' && n > 0 && Number.isFinite(n);
}
