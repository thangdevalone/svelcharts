import { afterEach, beforeEach, expect, vi, type MockInstance } from 'vitest';

let warn: MockInstance<typeof console.warn>;
let error: MockInstance<typeof console.error>;

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  error = vi.spyOn(console, 'error').mockImplementation(() => {});
});

/** Hydration mismatches and frozen deriveds are only reported on the console, so any output fails the test. */
afterEach(() => {
  const calls = [...warn.mock.calls, ...error.mock.calls];
  warn.mockRestore();
  error.mockRestore();
  expect(calls).toEqual([]);
});
