---
title: Areas
description: Areas, stacks, shares and ranges.
group: Guides
---

`Area` works like `Line` and fills the space below. Use it in an `AreaChart` or a `ComposedChart`. For a filling that fades out, use a gradient: `fill={{ color: '#ff3e00', definition: linearGradient(gradients.fadeDown) }}`, or one of your own:

[example GradientArea]

## Stacks and shares

Areas with the same `stackId` are stacked. `stackOffset="expand"` turns them into shares.

[example StackedAreas]

## Ranges

If the value is a list of two numbers, the space between them is filled.

[example RangeArea]

## Where the filling ends

Normally at zero. `baseValue` takes another number, `'dataMin'` or `'dataMax'`, on a single area or on the chart.
