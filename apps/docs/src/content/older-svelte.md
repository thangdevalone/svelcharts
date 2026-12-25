---
title: Svelte 3 and 4
search: Charts for Svelte 3 and Svelte 4
description: Use the same charts in an app that still runs Svelte 3 or Svelte 4: import them from svelcharts/legacy, and see what is different there.
group: Introduction
---

Import from `svelcharts/legacy`. The components, their names and their props are the same. You need svelcharts 0.3.0 or later.

```svelte
<script>
  import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts/legacy';

  let data = [
    { day: 'Mon', orders: 12 },
    { day: 'Tue', orders: 19 },
    { day: 'Wed', orders: 9 },
  ];
</script>

<ResponsiveContainer width="100%" height={300}>
  <LineChart {data}>
    <XAxis dataKey="day" />
    <YAxis />
    <Tooltip />
    <Line dataKey="orders" stroke="#ff3e00" />
  </LineChart>
</ResponsiveContainer>
```

Server rendering, `{#if}`, `{#each}` and changing data work as usual.

## Which import do I need?

| Your Svelte     | Import from         |
| --------------- | ------------------- |
| 5.58.1 or later | `svelcharts`        |
| 4               | `svelcharts/legacy` |
| 3.55 or later   | `svelcharts/legacy` |

If you are on an older Svelte 5, update it with `npm install svelte@latest`.

Every version in this table is tested on each change of the library. Svelte 6 does not exist yet. A test runs with the newest Svelte every week, so that we notice early when something has to change.

## Your own shapes and tooltips

Older versions have no snippets. Write a component instead, and wrap it: `svg` for everything inside of the drawing, `html` for the `content` of a tooltip or legend.

```svelte
<script>
  import { Bar, BarChart, Tooltip, html, svg } from 'svelcharts/legacy';
  import Card from './Card.svelte';
  import Peg from './Peg.svelte';
</script>

<BarChart {data} width={400} height={200}>
  <Tooltip content={html(Card)} />
  <Bar dataKey="orders" shape={svg(Peg)} />
</BarChart>
```

Your component receives as props what a snippet receives as its argument. This is `Peg.svelte`:

```svelte
<script>
  export let x;
  export let y;
  export let width;
  export let height;
</script>

<path d="M{x + width / 2},{y + height}V{y}" stroke="#ff3e00" stroke-width="4" />
```

## Maps

They have an entry of their own here too: `import { MapChart, MapDots } from 'svelcharts/legacy/map'`. See [Maps](/docs/maps/).

## What is different

- **Events are props.** Write `onclick={select}`, not `on:click={select}`.
- **Only parts of the chart go inside of a chart.** Other elements, such as your own `<defs>`, are not drawn. For gradients and patterns, see [bars](/docs/bars/).
- **No functions for your own parts.** `useXAxisScale` and the others need Svelte 5.
- **More to download.** The charts bring the small runtime of Svelte 5 along: about 90 KB with gzip for a line chart with axes, tooltip and legend, instead of 62.

## When you move to Svelte 5

Change the import to `svelcharts`, and replace `svg(…)` and `html(…)` with snippets. Everything else stays.

You can do that later: `svelcharts/legacy` also runs in Svelte 5, apart from `svg(…)` and `html(…)`.
