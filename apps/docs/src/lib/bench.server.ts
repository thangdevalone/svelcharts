import others from '../../../../benchmarks/results.json';
import measured from '../../../../packages/parity/bench/results.json';

export interface Test {
  name: string;
  ours: string;
  theirs: string;
  /** Such as 7.5, or 1 when both are the same. */
  times: number;
}
/** A library for Svelte and what four tools say about it. */
export interface Rival {
  name: string;
  /** Milliseconds until 10,000 points can be seen. */
  visible: number;
  cells: Array<{ text: string; isBest: boolean }>;
}
export interface Bench {
  rivals: Rival[];
  tests: Test[];
  race: { ours: number; theirs: number; times: number };
  faster: number;
  count: number;
}

const { results, sizes } = measured;
type Name = keyof typeof results;
const race = results['Line, 10,000 points'];

const show = (value: number) => `${value >= 20 ? Math.round(value) : value} ms`;
const timed = (name: Name, title: string = name): Test => {
  const { svelcharts, recharts } = results[name];
  return {
    name: title,
    ours: show(svelcharts),
    theirs: show(recharts),
    times: results[name]['times faster'],
  };
};
const sized = (name: keyof typeof sizes, title: string): Test => {
  const { svelcharts, recharts } = sizes[name];
  const times = parseFloat(recharts) / parseFloat(svelcharts);
  return { name: title, ours: svelcharts, theirs: recharts, times: Math.round(times * 10) / 10 };
};

const titles = {
  svelcharts: 'svelcharts',
  tanstack: 'TanStack Charts',
  layerchart: 'LayerChart',
  unovis: 'Unovis',
  chartjs: 'Chart.js',
  svelteplot: 'SveltePlot',
};
type Library = keyof typeof titles;
const libraries = Object.keys(titles) as Library[];
const visibleOf = (name: Library) => Math.round((others.tachometer[name].low + others.tachometer[name].high) / 2);
/** In the order of the table. For the score, more is better. */
const columns = [
  { read: visibleOf, unit: ' ms' },
  { read: (name: Library) => Math.round(others.playwright['draw 10,000'][name]), unit: ' ms' },
  { read: (name: Library) => Math.round(others['size-limit'][name]), unit: ' KB' },
  { read: (name: Library) => others.lighthouse[name].score, unit: '', isMoreBetter: true },
];
const rivals = libraries
  .map((name) => ({
    name: titles[name],
    visible: visibleOf(name),
    cells: columns.map(({ read, unit, isMoreBetter }) => {
      const all = libraries.map(read).sort((a, b) => a - b);
      const best = isMoreBetter ? all.at(-1) : all[0];
      return { text: `${read(name)}${unit}`, isBest: read(name) === best };
    }),
  }))
  .sort((a, b) => a.visible - b.visible);

/** What the landing page says about speed. The numbers come from the benchmark, so that they cannot differ from it. */
export const bench: Bench = {
  rivals,
  // One of each kind. The one with the smallest difference is among them.
  tests: [
    timed('Line, 10,000 points', 'Draw a line with 10,000 points'),
    timed('Line, 1,000 points', 'Draw a line with 1,000 points'),
    timed('Bars, 500', 'Draw 500 bars'),
    timed('Pie, 60 slices', 'Draw a pie with 60 slices'),
    timed('New data for 200 bars', 'Change the data of 200 bars'),
    timed('Pointer over 10,000 points, per frame', 'Move the pointer, per frame'),
    sized('typical', 'Download a line chart'),
  ],
  race: { ours: race.svelcharts, theirs: race.recharts, times: race['times faster'] },
  faster: Object.values(results).filter((result) => result['times faster'] > 1).length,
  count: Object.keys(results).length,
};
