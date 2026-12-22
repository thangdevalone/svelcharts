import { highlight } from '#lib/server.js';

const pairs: Array<[title: string, text: string, recharts: string, svelcharts: string]> = [
  [
    'Elements and render functions become snippets',
    'This applies to content, dot, activeDot, tick and cursor. A snippet receives the props that the function received.',
    `<Tooltip content={<MyTooltip currency="EUR" />} />
<Line dot={(props) => <Star {...props} />} />`,
    `<Tooltip>
  {#snippet content(props)}<MyTooltip {...props} currency="EUR" />{/snippet}
</Tooltip>
<Line>
  {#snippet dot(props)}<Star {...props} />{/snippet}
</Line>`,
  ],
  [
    'Events are lowercase, and className is class',
    'The arguments are the same, except that you get the DOM event instead of a React event.',
    `<LineChart className="sales" onClick={(state) => open(state.activeLabel)} />`,
    `<LineChart class="sales" onclick={(state) => open(state.activeLabel)} />`,
  ],
  [
    'Rare scales have to be registered',
    'linear, band, point, log, pow, sqrt and symlog work by name. Others are left out of the bundle until you ask for them.',
    `<XAxis dataKey="date" type="number" scale="time" />`,
    `<script>
  import { registerScale } from 'svelcharts';
  import { scaleTime } from 'd3-scale';
  registerScale('time', scaleTime);
</script>

<XAxis dataKey="date" type="number" scale="time" />`,
  ],
];

export const load = async () => ({
  pairs: await Promise.all(
    pairs.map(async ([title, text, recharts, svelcharts]) => ({
      title,
      text,
      recharts: await highlight(recharts),
      svelcharts: await highlight(svelcharts),
    })),
  ),
});
