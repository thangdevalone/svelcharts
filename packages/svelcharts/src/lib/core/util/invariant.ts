/** Same contract as the tiny-invariant package. */
export default function invariant(condition: unknown, message?: string): asserts condition {
  if (!condition) throw new Error(message ? `Invariant failed: ${message}` : 'Invariant failed');
}
