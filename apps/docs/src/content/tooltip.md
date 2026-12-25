---
title: Tooltip
search: Chart tooltips in Svelte: format, style or replace
description: Format the values of a chart tooltip in Svelte, replace it with your own markup, keep it in one place, or show it from the start.
group: Guides
---

Add `<Tooltip />`, and the chart shows the values at the pointer.

## As a card

`variant="card"` shows a mark, a name and a value in each row. The cursor glides from point to point, and the box fades in where it belongs. Without it, the tooltip looks as in Recharts.

```svelte
<Tooltip variant="card" indicator="line" />
```

| Prop                      | Effect                                                  |
| ------------------------- | ------------------------------------------------------- |
| `indicator`               | The mark: `dot`, `line`, `dashed` or `none`             |
| `hideLabel`               | Leaves out the heading                                  |
| `smooth={false}`          | The cursor jumps, and the box comes from its last place |
| `animationDuration={300}` | How long a move takes, in milliseconds                  |

Set its colours with CSS, for the whole page or for one chart:

```css
:root {
  --tooltip-background: #14161f;
  --tooltip-color: #fff;
  --tooltip-border: #333;
  --tooltip-radius: 12px;
  --tooltip-shadow: none;
}
```

`smooth` works with your own content too. To start from the card, use `TooltipCard` inside of the snippet:

```svelte
<Tooltip smooth>
  {#snippet content(props)}
    <TooltipCard {...props} contentStyle={{ minWidth: 200 }} />
  {/snippet}
</Tooltip>
```

See the [tooltips to copy](/charts/tooltip/).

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
