---
title: Axes and grid
search: Chart axes and grid in Svelte: ticks, time and log scales
description: Set the range, ticks and labels of chart axes in Svelte. With time axes, logarithmic scales, several axes in one chart, and grid lines.
group: Guides
---

`XAxis` shows categories and `YAxis` shows numbers, unless you set `type`. A chart works without them. They add labels and control the scale.

## Range

`domain` takes the first and the last value. Use a number, `'auto'` for a round value, `'dataMin'`, `'dataMax'`, or a sum such as `'dataMax + 10'`.

```svelte
<YAxis domain={[0, 100]} />
<YAxis domain={['dataMin - 5', 'dataMax + 5']} />
```

The default of the y axis is `[0, 'auto']`. Values outside of your range widen it again. With `allowDataOverflow` they are cut off instead.

## Labels

`tickFormatter` changes the text. `unit` adds something to the end of it. When labels would overlap, some are left out; `interval={0}` keeps them all. A snippet draws the label itself, here with `Text`, which breaks lines:

[example AxisLabels]

## Dates

As categories, dates are spaced evenly. For true distances, make the axis a number axis with a scale for time, and pass timestamps.

[example TimeAxis]

The example formats in UTC. Local time may differ between the server and the browser.

## Other scales

These work by name: `linear`, `band`, `point`, `log`, `pow`, `sqrt`, `symlog`. For any other scale, install the package with `npm install d3-scale`. Pass its scale as an object, or register its name once:

```ts
import { registerScale } from 'svelcharts';
import { scaleTime } from 'd3-scale';

registerScale('time', scaleTime); // <XAxis scale="time" /> works from here on
```

A logarithmic axis cannot contain zero, so set its domain:

```svelte
<YAxis scale="log" domain={[1, 'auto']} />
```

## Two axes

Give the axes ids, and point every line at one of them.

[example TwoAxes]

## Vertical charts

[example Vertical]

## Grid

`CartesianGrid` draws lines at the ticks. Use `horizontal={false}` or `vertical={false}` to drop one direction, and `strokeDasharray` for dashes. `horizontalFill` takes colours, gradients and patterns for stripes.

```svelte
<CartesianGrid vertical={false} strokeDasharray="3 3" />
```

For lines at other places, give their positions in pixels as `horizontalPoints`, or calculate them from the axis:

```svelte
<CartesianGrid
  horizontalCoordinatesGenerator={({ yAxis }) => [0, 50, 90].map((value) => yAxis.scale?.map(value) ?? 0)}
/>
```
