/**
 * Five colours that work together: the main one, a softer partner, a dark one, an accent and a pale one for the rest.
 * The charts use them as `var(--chart-1)` to `var(--chart-5)`.
 */
export const palettes = [
  { name: 'Orange', colours: ['#ff5a1f', '#93a8e8', '#1d2b4f', '#ffb238', '#dfe3ec'] },
  { name: 'Blue', colours: ['#2f6bff', '#6ccfba', '#14264d', '#ffb74a', '#dee4ef'] },
  { name: 'Green', colours: ['#0c9a6f', '#f0bf4c', '#143d38', '#6fb7e8', '#dce7e2'] },
  { name: 'Violet', colours: ['#7a4dff', '#ff9f85', '#2a1a59', '#45bfc4', '#e4e0ee'] },
  { name: 'Neutral', colours: ['#3f4452', '#a9aebb', '#14161f', '#737988', '#dcdfe6'] },
];

export const toCss = (colours: readonly string[]) => colours.map((colour, i) => `--chart-${i + 1}: ${colour};`);
