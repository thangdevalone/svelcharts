/** Five steps of one colour. The charts use them as `var(--chart-1)` to `var(--chart-5)`. */
export const palettes = [
  { name: 'Orange', colours: ['#ff5a1f', '#ffb48f', '#c93400', '#ff8a5c', '#ffd9c7'] },
  { name: 'Blue', colours: ['#2b7fff', '#8ec5ff', '#1447e6', '#51a2ff', '#cfe5ff'] },
  { name: 'Green', colours: ['#00a86b', '#7bdcb5', '#00704a', '#35c48d', '#c9f2e1'] },
  { name: 'Violet', colours: ['#7f56f5', '#c4b0ff', '#5a2fd1', '#a182ff', '#e4dbff'] },
  { name: 'Neutral', colours: ['#3f4452', '#a9aebb', '#14161f', '#737988', '#dcdfe6'] },
];

export const toCss = (colours: readonly string[]) => colours.map((colour, i) => `--chart-${i + 1}: ${colour};`);
