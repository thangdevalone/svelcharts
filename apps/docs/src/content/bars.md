---
title: Bars
search: Bar charts in Svelte: grouped, stacked, horizontal
description: Draw bar charts in Svelte: grouped, stacked and horizontal bars, rounded corners, and a colour of its own for each bar.
group: Guides
---

Put `Bar` into a `BarChart`. Several of them stand next to each other.

[example Bars]

## Stacks

Bars with the same `stackId` are stacked. To round the corners of the stack as a whole, wrap them in `BarStack` instead.

This chart also has `layout="vertical"`, which makes the bars horizontal. The axes then swap their types: `XAxis` shows the numbers and `YAxis` the categories.

[example StackedBars]

`stackOffset="expand"` on the chart shows shares of the whole, and `stackOffset="sign"` stacks negative values downwards.

## Rounded corners

`radius` takes one number, or a list of four: top left, top right, bottom right, bottom left.

[example RoundedBars]

## From one value to another

If the value is a list of two numbers, the bar floats between them.

[example FloatingBars]

## Colours

A `fill` in the data colours a single bar.

[example BarColors]

## Size

Bars share the width of a category. `barSize` sets a width in pixels, and `maxBarSize` a limit. On the chart, `barGap` is the space between bars of a category, `barCategoryGap` the space between categories. `minPointSize={3}` keeps small values visible.

## Your own shape

The `shape` snippet draws a bar. It receives its place, its attributes and the data entry as `payload`.

[example BarShape]

`activeBar` takes the same values, for the bar at the pointer. `background` draws something behind every bar, over the full length of the axis:

[example ProgressBars]

## One bar at a time

By default the tooltip shows all bars of a category. With `<Tooltip shared={false} />` it shows the one under the pointer. Handlers on a `Bar` receive the bar, its index and the event:

```svelte
<Bar dataKey="value" onclick={(bar, index) => select(bar.payload)} />
```
