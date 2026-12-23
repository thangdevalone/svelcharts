<!-- A chart that puts itself together, one line of code after the other. Every line can be switched on and off. -->
<script lang="ts">
  import {
    Area,
    Bar,
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';
  import { onMount } from 'svelte';

  const lines = [
    { tag: 'CartesianGrid', props: [['vertical', '{false}']] },
    { tag: 'XAxis', props: [['dataKey', '"month"']] },
    { tag: 'YAxis', props: [['unit', '"k"']] },
    {
      tag: 'Bar',
      props: [
        ['dataKey', '"orders"'],
        ['radius', '{6}'],
      ],
    },
    {
      tag: 'Area',
      props: [
        ['dataKey', '"visits"'],
        ['type', '"monotone"'],
      ],
    },
    {
      tag: 'Line',
      props: [
        ['dataKey', '"goal"'],
        ['type', '"monotone"'],
      ],
    },
    { tag: 'Tooltip', props: [] },
    { tag: 'Legend', props: [] },
  ] as const;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  let data = $state.raw([
    { month: 'Jan', orders: 24, visits: 38, goal: 30 },
    { month: 'Feb', orders: 31, visits: 46, goal: 34 },
    { month: 'Mar', orders: 27, visits: 52, goal: 39 },
    { month: 'Apr', orders: 42, visits: 60, goal: 45 },
    { month: 'May', orders: 50, visits: 57, goal: 52 },
    { month: 'Jun', orders: 47, visits: 71, goal: 58 },
    { month: 'Jul', orders: 62, visits: 78, goal: 65 },
    { month: 'Aug', orders: 74, visits: 92, goal: 71 },
  ]);
  let shown = $state(lines.map(() => true));
  /** The line that is being added. */
  let current = $state(-1);
  let isReady = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const has = (tag: (typeof lines)[number]['tag']) => shown[lines.findIndex((line) => line.tag === tag)];

  function play() {
    clearTimeout(timer);
    shown = lines.map(() => false);
    current = -1;
    const next = () => {
      current++;
      if (current >= lines.length) return void (current = -1);
      shown[current] = true;
      timer = setTimeout(next, lines[current]!.props.length > 1 ? 850 : 420);
    };
    timer = setTimeout(next, 500);
  }

  function toggle(i: number) {
    clearTimeout(timer);
    if (current >= 0) shown = lines.map(() => true);
    current = -1;
    shown[i] = !shown[i];
  }

  function shuffle() {
    const between = (low: number, high: number) => Math.round(low + Math.random() * (high - low));
    data = months.map((month, i) => ({
      month,
      orders: between(15 + i * 4, 40 + i * 6),
      visits: between(35 + i * 5, 60 + i * 6),
      goal: 30 + i * 6,
    }));
  }

  onMount(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
    isReady = true;
    return () => clearTimeout(timer);
  });
</script>

<div class={['builder', { ready: isReady }]}>
  <div class="code" role="group" aria-label="Parts of the chart">
    <p><i>&lt;</i><b>ComposedChart</b> <em>{'{data}'}</em><i>&gt;</i></p>
    {#each lines as { tag, props }, i (tag)}
      <button type="button" aria-pressed={shown[i]} class={{ current: current === i }} onclick={() => toggle(i)}>
        <i>&lt;</i><b>{tag}</b>{#each props as [name, value] (name)}<u>{name}</u><i>=</i><em>{value}</em>{/each}
        <i>/&gt;</i>
      </button>
    {/each}
    <p><i>&lt;/</i><b>ComposedChart</b><i>&gt;</i></p>
  </div>

  <div class="stage">
    <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 720, height: 420 }}>
      <ComposedChart {data} margin={{ top: 16, right: 12, bottom: 4, left: 0 }} title="Visits and orders per month">
        {#if has('CartesianGrid')}<CartesianGrid vertical={false} stroke="#ffffff1c" />{/if}
        <XAxis dataKey="month" hide={!has('XAxis')} stroke="#ffffff40" tick={{ fill: '#b4b8c4' }} tickLine={false} />
        <YAxis
          hide={!has('YAxis')}
          unit="k"
          width={44}
          domain={[0, 100]}
          axisLine={false}
          tickLine={false}
          tick={{ fill: '#b4b8c4' }}
        />
        {#if has('Bar')}<Bar
            dataKey="orders"
            fill="#ff4a0f"
            radius={[6, 6, 0, 0]}
            maxBarSize={44}
            animationDuration={800}
          />{/if}
        {#if has('Area')}
          <Area
            type="monotone"
            dataKey="visits"
            stroke="#ffb27a"
            strokeWidth={2}
            fill="#ff8a3d"
            fillOpacity={0.22}
            animationDuration={900}
          />
        {/if}
        {#if has('Line')}
          <Line type="monotone" dataKey="goal" stroke="#ffd23f" strokeWidth={3} dot={false} animationDuration={700} />
        {/if}
        {#if has('Tooltip')}
          <Tooltip
            defaultIndex={5}
            cursor={{ fill: '#ffffff14' }}
            contentStyle={{ background: '#1f222b', border: '1px solid #3a3e4b', borderRadius: 10, color: '#fff' }}
            itemStyle={{ color: '#fff' }}
          />
        {/if}
        {#if has('Legend')}<Legend iconType="circle" />{/if}
      </ComposedChart>
    </ResponsiveContainer>
  </div>

  <div class="actions">
    <button type="button" onclick={play}>Build it again</button>
    <button type="button" onclick={shuffle}>New data</button>
    <span>Click a line of code to switch it off.</span>
  </div>
</div>

<style>
  .builder {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 26.5rem) minmax(0, 1fr);
    border: 1px solid #ffffff1f;
    border-radius: 18px;
    background: #181b23;
    box-shadow: 0 40px 120px -30px #ff3e0073;
  }
  .code {
    padding: 1.5rem 1rem;
    border-right: 1px solid #ffffff14;
    font: var(--code);
    font-size: 14px;
    font-variant-ligatures: none;
    color: #8f94a3;
  }
  .code p {
    margin: 0;
    padding: 0.32rem 0.6rem;
  }
  .code button {
    display: block;
    width: 100%;
    margin: 2px 0;
    padding: 0.32rem 0.6rem 0.32rem 1.8rem;
    border: 0;
    border-radius: 7px;
    color: inherit;
    background: none;
    font: inherit;
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
    transition:
      opacity 0.25s,
      background 0.25s;
  }
  .code button:hover {
    background: #ffffff12;
  }
  .code button[aria-pressed='false'] {
    opacity: 0.35;
  }
  .code .current {
    background: #ff4a0f3d;
  }
  i,
  em,
  b,
  u {
    font-style: normal;
    font-weight: 400;
    text-decoration: none;
  }
  b {
    color: #ff8a5c;
  }
  u {
    margin-left: 1ch;
    color: #c9cdd8;
  }
  em {
    color: #ffd23f;
  }
  .stage {
    height: 27rem;
    min-width: 0;
    padding: 1.25rem 1.25rem 0.75rem 0.75rem;
  }
  /* The finished chart is in the page, for those without scripts. Others see it being built. */
  @media (scripting: enabled) {
    .builder:not(.ready) .stage {
      visibility: hidden;
    }
  }
  .actions {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
    padding: 0.9rem 1.25rem;
    border-top: 1px solid #ffffff14;
    color: #a2a7b5;
    font-size: 0.9rem;
  }
  .actions button {
    padding: 0.4rem 0.85rem;
    border: 1px solid #ffffff2e;
    border-radius: 8px;
    color: #fff;
    background: none;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .actions button:hover {
    background: #ffffff14;
  }
  .builder .stage :global(:is(.recharts-legend-item-text, .recharts-tooltip-item)) {
    color: #d5d8e0 !important;
  }
  button:focus-visible {
    outline-color: #ff8a5c;
  }
  @media (max-width: 900px) {
    .builder {
      grid-template-columns: minmax(0, 1fr);
    }
    .stage {
      order: -1;
      height: 20rem;
      border-bottom: 1px solid #ffffff14;
    }
    .code {
      padding: 1rem 0.5rem;
      border: 0;
      font-size: 13px;
    }
    .code button {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
</style>
