<script lang="ts" module>
  import type { Snippet } from '#lib/server.js';

  export type Template = 'bar' | 'stackedBar' | 'line' | 'area' | 'stackedArea' | 'pie';
  /** Highlighted while the site is built, with values that stand for the ones of the controls. */
  export type Templates = Record<Template, Snippet>;
</script>

<script lang="ts">
  import {
    Pie,
    PieChart,
    Area,
    AreaChart,
    Bar,
    BarChart,
    BarStack,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';
  import Code from '#lib/components/Code.svelte';

  let { templates }: { templates: Templates } = $props();

  const data = [
    { month: 'Jan', online: 42, shops: 65 },
    { month: 'Feb', online: 51, shops: 59 },
    { month: 'Mar', online: 48, shops: 62 },
    { month: 'Apr', online: 66, shops: 54 },
    { month: 'May', online: 74, shops: 57 },
    { month: 'Jun', online: 91, shops: 48 },
  ];
  const kinds = [
    { value: 'bar', title: 'Bar' },
    { value: 'line', title: 'Line' },
    { value: 'area', title: 'Area' },
    { value: 'pie', title: 'Donut' },
  ] as const;
  const curves = [
    { value: 'monotone', title: 'Smooth' },
    { value: 'linear', title: 'Straight' },
    { value: 'step', title: 'Steps' },
  ] as const;
  const colours = [
    { title: 'Orange', main: '#ff3e00', light: '#ffb48c' },
    { title: 'Blue', main: '#3454d1', light: '#a9b8f0' },
    { title: 'Teal', main: '#0f766e', light: '#8fd3cb' },
    { title: 'Ink', main: '#14161f', light: '#b4b9c6' },
  ];

  let kind = $state<(typeof kinds)[number]['value']>('bar');
  let radius = $state(6);
  let curve = $state<(typeof curves)[number]['value']>('monotone');
  let colour = $state(0);
  let isStacked = $state(false);

  const { main, light } = $derived(colours[colour]!);
  /** The code says black. On a dark page it is drawn in white. */
  const shown = $derived(main === '#14161f' ? 'var(--ink)' : main);
  const template = $derived(
    templates[kind === 'line' || kind === 'pie' || !isStacked ? kind : kind === 'bar' ? 'stackedBar' : 'stackedArea'],
  );
  const shares = $derived([
    { name: 'online', value: 372, fill: shown },
    { name: 'shops', value: 345, fill: light },
    { name: 'partners', value: 120, fill: 'var(--line)' },
  ]);
  const fillIn = (text: string, show: (value: string) => string) =>
    text
      .replaceAll('#c00001', show(main))
      .replaceAll('#c00002', show(light))
      .replaceAll('CURVE', show(curve))
      .replaceAll('77', show(String(radius)));
  const code = $derived(fillIn(template.code, (value) => value));
  const html = $derived(fillIn(template.html, (value) => `<mark>${value}</mark>`));
</script>

{#snippet frame()}
  <CartesianGrid vertical={false} stroke="var(--line)" />
  <XAxis dataKey="month" tickLine={false} />
  <YAxis width={36} axisLine={false} tickLine={false} />
  <Tooltip variant="card" />
  <Legend />
{/snippet}

<div class="playground">
  <div class="left">
    <div class="chart">
      <ResponsiveContainer width="100%" height={300} initialDimension={{ width: 580, height: 300 }}>
        {#if kind === 'bar'}
          <BarChart {data} maxBarSize={44} title="Orders per month">
            {@render frame()}
            {#if isStacked}
              <BarStack radius={[radius, radius, 0, 0]}>
                <Bar dataKey="online" fill={shown} />
                <Bar dataKey="shops" fill={light} />
              </BarStack>
            {:else}
              <Bar dataKey="online" fill={shown} radius={[radius, radius, 0, 0]} />
              <Bar dataKey="shops" fill={light} radius={[radius, radius, 0, 0]} />
            {/if}
          </BarChart>
        {:else if kind === 'line'}
          <LineChart {data} title="Orders per month">
            {@render frame()}
            <Line type={curve} dataKey="online" stroke={shown} strokeWidth={2} />
            <Line type={curve} dataKey="shops" stroke={light} strokeWidth={2} />
          </LineChart>
        {:else if kind === 'pie'}
          <PieChart title="Orders per channel">
            <Tooltip variant="card" />
            <Legend />
            <Pie
              data={shares}
              dataKey="value"
              innerRadius="58%"
              outerRadius="92%"
              paddingAngle={2}
              cornerRadius={radius}
            />
          </PieChart>
        {:else}
          <AreaChart {data} title="Orders per month">
            {@render frame()}
            {#if isStacked}
              <Area type={curve} stackId="all" dataKey="online" stroke={shown} fill={shown} />
              <Area type={curve} stackId="all" dataKey="shops" stroke={light} fill={light} />
            {:else}
              <Area type={curve} dataKey="online" stroke={shown} fill={shown} />
              <Area type={curve} dataKey="shops" stroke={light} fill={light} />
            {/if}
          </AreaChart>
        {/if}
      </ResponsiveContainer>
    </div>

    <form class="controls" aria-label="Change the chart" onsubmit={(event) => event.preventDefault()}>
      <fieldset>
        <legend>Chart</legend>
        <div class="segments">
          {#each kinds as { value, title } (value)}
            <label><input type="radio" name="kind" {value} bind:group={kind} />{title}</label>
          {/each}
        </div>
      </fieldset>
      {#if kind === 'bar' || kind === 'pie'}
        <div class="field">
          <label class="name" for="corners">Corners <output for="corners">{radius} px</output></label>
          <input id="corners" type="range" min="0" max="20" bind:value={radius} />
        </div>
      {:else}
        <fieldset>
          <legend>Curve</legend>
          <div class="segments">
            {#each curves as { value, title } (value)}
              <label><input type="radio" name="curve" {value} bind:group={curve} />{title}</label>
            {/each}
          </div>
        </fieldset>
      {/if}
      <fieldset>
        <legend>Colour</legend>
        <div class="swatches">
          {#each colours as { title, main: background }, i (title)}
            <label style:background={background === '#14161f' ? 'var(--ink)' : background} {title}>
              <input type="radio" name="colour" value={i} aria-label={title} bind:group={colour} />
            </label>
          {/each}
        </div>
      </fieldset>
      <label class="check">
        <input type="checkbox" bind:checked={isStacked} disabled={kind === 'line' || kind === 'pie'} />Stacked
      </label>
    </form>
  </div>
  <div class="source"><Code {html} {code} label="Code of the chart" /></div>
</div>

<style>
  .playground {
    display: grid;
    grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
    min-height: 28rem;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--page);
  }
  .left {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .chart {
    margin-block: auto;
    padding: 1.25rem 1.25rem 0.75rem;
    min-width: 0;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.9rem 1rem;
    padding: 0.9rem 1.25rem 1.1rem;
    border-top: 1px solid var(--line);
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  legend,
  .name {
    display: block;
    padding: 0;
    margin-bottom: 0.3rem;
    color: var(--muted);
    font-size: 0.8rem;
    font-weight: 600;
  }
  .field,
  input[type='range'] {
    width: 8.25rem;
  }
  output {
    float: right;
    font-weight: 400;
  }
  input[type='range'] {
    display: block;
    height: 2rem;
    margin: 0;
    accent-color: var(--ink);
    cursor: pointer;
  }
  .segments {
    display: inline-flex;
    border-radius: 8px;
    padding: 2px;
    border: 1px solid var(--line);
  }
  .segments label {
    position: relative;
    display: grid;
    place-items: center;
    height: 1.75rem;
    padding: 0 0.55rem;
    border-radius: 6px;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
  }
  .segments label:hover {
    color: var(--ink);
  }
  .segments label:has(:checked) {
    color: var(--page);
    background: var(--ink);
    box-shadow: 0 1px 2px rgb(20 33 61 / 0.2);
  }
  .segments input,
  .swatches input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  .swatches {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    height: 2rem;
  }
  .swatches label {
    position: relative;
    width: 1.4rem;
    height: 1.4rem;
    border-radius: 50%;
  }
  .swatches label:has(:checked) {
    box-shadow:
      0 0 0 2px var(--page),
      0 0 0 4px var(--ink);
  }
  .segments label:has(:focus-visible),
  .swatches label:has(:focus-visible) {
    outline: 2px solid var(--accent);
    outline-offset: 5px;
  }
  .segments label:has(:focus-visible) {
    outline-offset: 1px;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    height: 2rem;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
  }
  .check input {
    width: 1rem;
    height: 1rem;
    margin: 0;
    accent-color: var(--ink);
  }
  .check:has(:disabled) {
    color: var(--muted);
    cursor: default;
  }
  .source {
    display: grid;
    min-width: 0;
    border-radius: 0 11px 11px 0;
    border-left: 1px solid var(--line);
    background: var(--soft);
  }
  .source :global(.code) {
    margin: 0;
    border: 0;
    min-width: 0;
    background: none;
  }
  .source :global(pre) {
    padding: 1.25rem;
  }
  .source :global(mark) {
    color: inherit;
    background: color-mix(in srgb, #ff5a1f 22%, transparent);
    border-radius: 3px;
    padding: 1px 0;
  }
  @media (max-width: 900px) {
    .playground {
      grid-template-columns: minmax(0, 1fr);
      min-height: 0;
    }
    .source {
      border-top: 1px solid var(--line);
      border-left: 0;
      border-radius: 0 0 11px 11px;
    }
  }
  @media (max-width: 480px) {
    .chart {
      padding: 1rem 0.75rem 0.5rem;
    }
    .controls {
      padding-inline: 1rem;
      gap: 0.8rem 1.25rem;
    }
  }
</style>
