import { fileURLToPath } from 'node:url';

/** package.json maps `#collect` to the built files; tests run against the sources instead. */
export const aliases = (side: 'server' | 'browser') => ({
  '#collect': fileURLToPath(new URL(`../src/lib/state/collect.${side}.ts`, import.meta.url)),
  'svelcharts-src': fileURLToPath(new URL('../src/lib', import.meta.url)),
});
