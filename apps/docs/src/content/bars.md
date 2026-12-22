---
title: Bars
description: Grouped, stacked, horizontal and coloured bars.
group: Guides
---

Put `Bar` into a `BarChart`. Several of them stand next to each other.

[example Bars]

## Stacks

Bars with the same `stackId` are stacked. To round the corners of the stack as a whole, wrap them in `BarStack` instead. `layout="vertical"` makes them horizontal; the axes then swap their types.

[example StackedBars]

`stackOffset="expand"` on the chart shows shares of the whole, and `stackOffset="sign"` stacks negative values downwards.

## Colours

A `fill` in the data colours a single bar.

[example BarColors]

## Size

Bars share the width of a category. `barSize` sets a width in pixels, and `maxBarSize` a limit. On the chart, `barGap` is the space between bars of a category, `barCategoryGap` the space between categories. `minPointSize={3}` keeps small values visible.

## Your own shape

The `shape` snippet draws a bar. It receives its place, its attributes and the data entry as `payload`.

```svelte
<Bar dataKey="value" fill="#1f63d0">
  {#snippet shape({ x, y, width, height, fill })}
    <path d="M{x},{y + height}h{width}L{x + width / 2},{y}Z" {fill} />
  {/snippet}
</Bar>
```

`activeBar` takes the same values, for the bar at the pointer. `background` draws something behind every bar.

## One bar at a time

By default the tooltip shows all bars of a category. With `<Tooltip shared={false} />` it shows the one under the pointer. Handlers on a `Bar` receive the bar, its index and the event:

```svelte
<Bar dataKey="value" onclick={(bar, index) => select(bar.payload)} />
```
