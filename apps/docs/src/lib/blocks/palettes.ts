/**
 * Five colours that work together: the main one, a softer partner, a dark one, an accent and a pale one for the rest.
 * The charts use them as `var(--chart-1)` to `var(--chart-5)`.
 */
export const palettes = [
  { name: 'Orange', colours: ['#ff5a1f', '#ffb48c', '#2b1a12', '#ffc53d', '#f1e8e3'] },
  { name: 'Blue', colours: ['#2f6bff', '#6ccfba', '#14264d', '#ffb74a', '#dee4ef'] },
  { name: 'Green', colours: ['#0c9a6f', '#f0bf4c', '#143d38', '#6fb7e8', '#dce7e2'] },
  { name: 'Violet', colours: ['#7a4dff', '#ff9f85', '#2a1a59', '#45bfc4', '#e4e0ee'] },
  { name: 'Neutral', colours: ['#3f4452', '#a9aebb', '#15171f', '#737988', '#dcdfe6'] },
];

export const toCss = (colours: readonly string[]) => colours.map((colour, i) => `--chart-${i + 1}: ${colour};`);
/** For this website, where the dark and the pale colours change on a dark page. See dark.ts. */
export const toPageCss = (colours: readonly string[]) =>
  toCss(colours.map((colour) => `var(--c-${colour.slice(1)}, ${colour})`));
