import type { Plugin } from 'vite';

/**
 * What the neutral colours in the charts and examples become on a dark page. The files keep their plain colours, which is
 * what a reader copies. On this website, `#14161f` turns into `var(--c-14161f, #14161f)`, and the page sets that
 * variable when it is dark.
 */
const dark: Record<string, string> = {
  // Letters, from strong to quiet. `#101218` is for letters on a colour, and stays.
  '14161f': '#f4f5f7',
  '434857': '#b9bdc9',
  '3b4660': '#b9bdc9',
  '676c7a': '#9297a5',
  '71717a': '#9297a5',
  '66718a': '#9297a5',
  '666': '#9297a5',
  // A dark series, which can have white letters on it.
  '22262f': '#7c8294',
  '2a2e3a': '#d3d6de',
  // Lines and quiet areas.
  a5a9b5: '#7f8492',
  c5c9d3: '#454955',
  cfd3dd: '#454955',
  b9bdc9: '#5a5f6d',
  c9c9d0: '#5a5f6d',
  c5ccd9: '#454955',
  e6e7eb: '#2a2c35',
  e4e4e8: '#2a2c35',
  ededf0: '#2a2c35',
  dfe1e6: '#2a2c35',
  d4d4da: '#454955',
  f4f4f5: '#23252d',
  f0f1f4: '#33363f',
  eef1f6: '#23252d',
  f6f8fb: '#23252d',
  // The page itself, for example between the slices of a pie. `#fff` is for letters on a colour, and stays.
  ffffff: '#121317',
  // The palettes: their dark and their pale colour.
  '2b1a12': '#a8604a',
  '14264d': '#5a78c8',
  '143d38': '#3f8579',
  '2a1a59': '#8573c9',
  '15171f': '#6a6f7e',
  '3f4452': '#8b91a3',
  f1e8e3: '#b3a39a',
  dee4ef: '#9fa9bd',
  dce7e2: '#9fb3aa',
  e4e0ee: '#aaa3bd',
  dcdfe6: '#a4a8b4',
};

export const adapt = (code: string) =>
  code
    .replace(/(stroke(?:="|: ')|background: )#fff\b/g, '$1#ffffff')
    // A dark button is not the opposite of a letter.
    .replace(/(background: )#14161f\b/g, '$1#BUTTON')
    .replace(/#([0-9a-f]{3,6})\b/gi, (all, hex: string) =>
      hex.toLowerCase() in dark ? `var(--c-${hex.toLowerCase()}, ${all})` : all,
    )
    .replaceAll('#BUTTON', 'var(--c-button, #14161f)');

const css = `:root.dark {\n${Object.entries(dark)
  .map(([hex, colour]) => `  --c-${hex}: ${colour};`)
  .join('\n')}\n  --c-button: #363944;\n}\n`;

const files = /\/src\/lib\/(blocks\/.*|examples\/.*|landing\/(Compare|Orders)|blocks\/palettes)\.(svelte|ts)$/;

/** Has to come before Svelte. */
export const darkCharts = (): Plugin => ({
  name: 'dark-charts',
  enforce: 'pre',
  resolveId: (id) => (id === 'virtual:dark.css' ? id : undefined),
  load: (id) => (id === 'virtual:dark.css' ? css : undefined),
  transform: (code, id) =>
    files.test(id.replaceAll('\\', '/')) && !id.endsWith('.ts') ? { code: adapt(code), map: null } : undefined,
});
