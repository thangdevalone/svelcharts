---
title: Tooltip
description: Format the tooltip, replace it, or fix it in place.
group: Guides
---

Add `<Tooltip />`, and the chart shows the values at the pointer.

## Format

`formatter` changes a value. Return `[value, name]` to change its name too, or `null` to leave it out. `labelFormatter` changes the heading.

```svelte
<Tooltip formatter={(value) => `${value} kg`} labelFormatter={(label) => `Week ${label}`} />
```

To change its look, pass `contentStyle`, `labelStyle` and `itemStyle`.

## Your own content

The `content` snippet replaces the box. It receives `active`, `label` and `payload`, which has one entry for every series.

[example CustomTooltip]

For several series, go through the entries of `payload`:

[example TooltipRows]

## The line at the pointer

`cursor` is the vertical line, or the grey band in a chart with bars. Pass `false` to hide it or an object to style it.

```svelte
<Tooltip cursor={{ stroke: '#ff3e00', strokeDasharray: '4 4' }} />
```

## When and where

| Prop                               | Effect                                                |
| ---------------------------------- | ----------------------------------------------------- |
| `trigger="click"`                  | Opens on click instead of hover                       |
| `defaultIndex={2}`                 | Shows the third point before anyone touches the chart |
| `active`                           | Keeps the tooltip open once a point has been active   |
| `position={{ y: 0 }}`              | Fixes it in one or both directions                    |
| `allowEscapeViewBox={{ x: true }}` | Lets it leave the plot area                           |
| `portal={element}`                 | Renders it into another element                       |
