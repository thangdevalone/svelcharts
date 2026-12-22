import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { darkPalette, darkTheme, rounded } from 'svelcharts-src/index.js';
import ThemeApp from '../arch/ThemeApp.svelte';

const html = (model: object) => render(ThemeApp, { props: { model: { line: {}, bar: {}, ...model } as never } }).body;

it('the server draws charts in their theme', () => {
  const plain = html({});
  expect(plain).toContain('stroke="#3182bd"');
  expect(plain).not.toContain('stroke-linecap');
  const dark = html({ around: { ...darkTheme, ...rounded } });
  expect(dark).toContain(`stroke="${darkPalette[0]}"`);
  expect(dark).toContain('stroke-linecap="round"');
  expect(dark).not.toContain('#3182bd');
  expect(dark).not.toMatch(/NaN|undefined|\[object/);
});
