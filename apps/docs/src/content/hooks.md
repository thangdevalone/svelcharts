---
title: Your own parts
search: Draw your own components in a Svelte chart
description: Put your own Svelte components inside a chart. They read its scales, its size and its active point, and draw exactly where the data is.
group: Guides
---

A component inside a chart can draw any SVG. Functions such as `useXAxisScale` tell it about the chart.

[example Threshold]

The marker is this component:

```svelte
<!-- PeakMarker.svelte -->
<svelte:options namespace="svg" />

<script lang="ts">
  import { useCartesianScale, ZIndexLayer } from 'svelcharts';

  let { x, y }: { x: string; y: number } = $props();

  const place = useCartesianScale(() => ({ x, y }));
</script>

{#if place.current}
  <ZIndexLayer zIndex={700}>
    <g transform="translate({place.current.x}, {place.current.y})" fill="#22262f">
      <path d="M0,-4l-6,-9h12z" />
      <text y="-18" text-anchor="middle" font-weight="600">Best day</text>
    </g>
  </ZIndexLayer>
{/if}
```

The first line tells Svelte that this component contains SVG, not HTML.

Call these functions while the component initialises, as with context in Svelte. They return an object, and `current` is always up to date. Read it in the markup, in a `$derived` or in an `$effect`.

## The functions

| Function                                                       | `current`                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------- |
| `useXAxisScale(id)`, `useYAxisScale(id)`                       | Function from a value to pixels                           |
| `useXAxisInverseScale(id)`, `useYAxisInverseScale(id)`         | Function from pixels to a value                           |
| `useCartesianScale({ x, y })`                                  | Place of a point in pixels, in the middle of its category |
| `useXAxisDomain(id)`, `useYAxisDomain(id)`                     | First and last value, or all categories                   |
| `useXAxisTicks(id)`, `useYAxisTicks(id)`                       | Ticks that have a label                                   |
| `usePlotArea()`, `useOffset()`, `useMargin()`                  | Space between the axes, and around it                     |
| `useChartWidth()`, `useChartHeight()`, `useChartLayout()`      | Size and layout                                           |
| `useTheme()`                                                   | The theme of the chart, or `undefined`                    |
| `useIsTooltipActive()`, `useActiveTooltipLabel()`              | State of the tooltip                                      |
| `useActiveTooltipCoordinate()`, `useActiveTooltipDataPoints()` | Where it is, and for which data                           |

`useXAxisInverseDataSnapScale` and `useXAxisInverseTickSnapScale`, and the same for the y axis, return the nearest value in the data or the nearest tick.

## Layers

Your markup is drawn above the grid and below everything else. `ZIndexLayer` puts it into another layer. `DefaultZIndexes` lists those of the chart: lines are at 400, for example, and labels at 2000.
