---
title: Server rendering
search: Server-side rendered charts with SvelteKit
description: Charts render as SVG on the server with SvelteKit, so they are there before any JavaScript runs. How to set the first size, and what to avoid.
group: Introduction
---

A chart with a `width` and a `height` is complete in the HTML that the server sends: axes, labels, lines and legend. It works in SvelteKit without any setting, prerendered pages included.

## Responsive charts

The server does not know how wide the page will be. By default it leaves an empty space of the right height, and the chart appears once the browser has measured it. Give it a size to start with, and the chart is in the HTML as well. It then adjusts to the real width.

```svelte
<ResponsiveContainer width="100%" height={300} initialDimension={{ width: 800, height: 300 }}>
  <LineChart {data}>
    <Line dataKey="orders" />
  </LineChart>
</ResponsiveContainer>
```

## Load data

Load it in `load`, so that the server and the browser draw the same chart.

```ts
// +page.server.ts
export const load = async ({ fetch }) => ({
  orders: await fetch('/api/orders').then((response) => response.json()),
});
```

```svelte
<!-- +page.svelte -->
<script>
  import { Line, LineChart, XAxis } from 'svelcharts';
  let { data } = $props();
</script>

<LineChart data={data.orders} width={560} height={260}>
  <XAxis dataKey="day" />
  <Line dataKey="orders" />
</LineChart>
```

## Keep in mind

- The components inside a chart run twice on the server: once to find out what the chart contains, and once to draw it. Do not count, log or write in their scripts.
- The server estimates how wide text is. When the browser measures it, a label may move by a pixel or two. For an axis with long labels, set `width` or `height`.
- Random numbers, the current time and local time zones differ between server and browser.
- The entrance animation is skipped for charts that came from the server, because they are visible already.
