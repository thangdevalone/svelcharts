<script lang="ts">
  import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const firstForecast = months.indexOf('Oct');
  const metrics = [
    {
      name: 'Revenue',
      format: (value: number) => `€${value}k`,
      now: [62, 58, 71, 76, 84, 81, 92, 88, 97, 104, 118, 126],
      before: [55, 57, 60, 68, 70, 74, 73, 79, 82, 88, 99, 108],
    },
    {
      name: 'Orders',
      format: (value: number) => value.toLocaleString('en'),
      now: [1310, 1240, 1480, 1620, 1590, 1710, 1840, 1760, 1930, 2050, 2380, 2490],
      before: [1280, 1300, 1390, 1410, 1520, 1500, 1610, 1680, 1650, 1790, 2110, 2240],
    },
    {
      name: 'Returns',
      format: (value: number) => value.toLocaleString('en'),
      now: [96, 88, 92, 81, 85, 74, 70, 72, 61, 60, 68, 71],
      before: [92, 95, 90, 94, 99, 91, 88, 93, 90, 87, 104, 110],
    },
  ];
  const id = $props.id();

  let active = $state.raw(metrics[0]!);
  const data = $derived(
    months.map((month, i) => ({
      month,
      now: active.now[i]!,
      before: active.before[i]!,
      // The months to come are striped.
      look: i < firstForecast ? 'var(--chart-1)' : `url(#${id}-stripes)`,
    })),
  );

  const sum = (values: number[]) => values.slice(0, firstForecast).reduce((all, value) => all + value, 0);
  function change({ now, before }: (typeof metrics)[number]) {
    const percent = Math.round((sum(now) / sum(before) - 1) * 100);
    return `${percent > 0 ? '+' : '−'}${Math.abs(percent)}%`;
  }
</script>

<div class="overview">
  <div class="metrics" role="group" aria-label="Number to show">
    {#each metrics as metric (metric.name)}
      <button type="button" aria-pressed={active === metric} onclick={() => (active = metric)}>
        <span>{metric.name}</span>
        <strong>{metric.format(sum(metric.now))}</strong>
        <small>{change(metric)} <em>on last year</em></small>
        <div class="spark" aria-hidden="true">
          <LineChart
            width={84}
            height={36}
            data={metric.now.slice(0, firstForecast).map((value) => ({ value }))}
            margin={{ top: 3, right: 3, bottom: 3, left: 3 }}
            accessibilityLayer={false}
          >
            <YAxis hide domain={['dataMin', 'dataMax']} />
            <Line
              dataKey="value"
              type="monotone"
              stroke={active === metric ? 'var(--chart-1)' : '#a5a9b5'}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </div>
      </button>
    {/each}
  </div>

  <div class="main">
    <ul>
      <li><i></i>This year</li>
      <li><i class="striped"></i>Forecast</li>
      <li><i class="before"></i>Last year</li>
    </ul>
    <ResponsiveContainer width="100%" height={290} initialDimension={{ width: 820, height: 290 }}>
      <BarChart
        {data}
        barGap="-34%"
        barCategoryGap="12%"
        margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
        title="{active.name} per month"
      >
        <defs>
          <pattern id="{id}-stripes" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="#ffffff" />
            <rect width="7" height="7" fill="var(--chart-1)" fill-opacity="0.16" />
            <rect width="2.5" height="7" fill="var(--chart-1)" />
          </pattern>
        </defs>
        <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
        <YAxis tickLine={false} axisLine={false} width={48} tickCount={4} tickFormatter={active.format} />
        <Tooltip variant="card" formatter={(value) => active.format(Number(value))} />
        <Bar dataKey="before" name="Last year" fill="var(--chart-2)" fillOpacity={0.5} radius={[8, 8, 2, 2]} />
        <Bar dataKey="now" name="This year" fill="var(--chart-1)" stroke="#fff" strokeWidth={2} radius={[8, 8, 2, 2]}>
          {#each data as { month, look } (month)}<Cell fill={look} />{/each}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>

<style>
  .overview {
    display: grid;
    grid-template-columns: 17rem minmax(0, 1fr);
    gap: 1.75rem;
  }
  .metrics {
    display: grid;
    align-content: stretch;
  }
  button {
    display: grid;
    grid-template-columns: 1fr auto;
    align-content: center;
    padding: 0.8rem 1rem;
    border: 0;
    border-left: 2px solid #e6e7eb;
    color: #676c7a;
    background: none;
    font: inherit;
    font-size: 0.85rem;
    line-height: 1.4;
    text-align: left;
    cursor: pointer;
    transition: border-color 0.2s;
  }
  button:hover {
    border-color: #b9bdc9;
  }
  button[aria-pressed='true'] {
    border-color: var(--chart-1);
  }
  span,
  strong,
  small {
    grid-column: 1;
  }
  strong {
    color: #14161f;
    font-size: 1.6rem;
    font-weight: 650;
    line-height: 1.25;
    letter-spacing: -0.03em;
  }
  small {
    color: #434857;
    font-size: 0.8rem;
  }
  em {
    color: #676c7a;
    font-style: normal;
  }
  .spark {
    grid-area: 1 / 2 / span 3;
    align-self: center;
    pointer-events: none;
  }
  .main {
    min-width: 0;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.25rem 1.1rem;
    margin: 0 0 0.75rem;
    padding: 0;
    list-style: none;
    font-size: 0.8rem;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  i {
    width: 10px;
    height: 10px;
    border-radius: 3px;
    background: var(--chart-1);
  }
  .striped {
    background: repeating-linear-gradient(135deg, var(--chart-1) 0 2px, transparent 2px 4px);
  }
  .before {
    background: var(--chart-2);
    opacity: 0.5;
  }
  @media (max-width: 760px) {
    .overview {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.25rem;
    }
    .metrics {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      margin-inline: -0.5rem;
    }
    button {
      border-left: 0;
      border-bottom: 2px solid #e6e7eb;
      grid-template-columns: minmax(0, 1fr);
      padding: 0.6rem 0.7rem;
    }
    strong {
      font-size: 1.15rem;
    }
    .spark,
    em {
      display: none;
    }
  }
</style>
