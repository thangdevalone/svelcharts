import measured from '../../../../packages/parity/bench/results.json';

export interface Test {
  name: string;
  ours: string;
  theirs: string;
  /** How long ours takes, or how large it is, when Recharts is 1. */
  share: number;
  /** Such as 7.5, or 1 when both are the same. */
  times: number;
}
export interface Bench {
  groups: Array<{ title: string; note: string; tests: Test[] }>;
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
    share: svelcharts / recharts,
    times: results[name]['times faster'],
  };
};
const sized = (name: keyof typeof sizes, title: string): Test => {
  const { svelcharts, recharts } = sizes[name];
  const share = parseFloat(svelcharts) / parseFloat(recharts);
  return { name: title, ours: svelcharts, theirs: recharts, share, times: Math.round(10 / share) / 10 };
};

/** What the landing page says about speed. The numbers come from the benchmark, so that they cannot differ from it. */
export const bench: Bench = {
  groups: [
    {
      title: 'First draw',
      note: 'until the chart is there',
      tests: [
        timed('Line, 10,000 points'),
        timed('Line, 1,000 points'),
        timed('Line with dots, 1,000 points', 'Line with 1,000 dots'),
        timed('3 stacked areas, 1,000 points each', '3 stacked areas'),
        timed('Bars, 500', '500 bars'),
        timed('Scatter, 1,000 points', '1,000 scattered points'),
        timed('Pie, 60 slices', 'Pie with 60 slices'),
      ],
    },
    {
      title: 'New data',
      note: 'until the chart has changed',
      tests: [
        timed('New data for a line, 1,000 points', 'Line, 1,000 points'),
        timed('New data for 200 bars', '200 bars'),
      ],
    },
    {
      title: 'Every frame',
      note: '16.7 ms is the limit for smooth motion',
      tests: [
        timed('Pointer over 10,000 points, per frame', 'Pointer over 10,000 points'),
        timed('Entrance of 10,000 points, per frame', 'Entrance of 10,000 points'),
      ],
    },
    {
      title: 'Download',
      note: 'with gzip, without the framework',
      tests: [sized('LineChart + Line', 'Only a line'), sized('typical', 'With axes, tooltip and legend')],
    },
  ],
  race: { ours: race.svelcharts, theirs: race.recharts, times: race['times faster'] },
  faster: Object.values(results).filter((result) => result['times faster'] > 1).length,
  count: Object.keys(results).length,
};
