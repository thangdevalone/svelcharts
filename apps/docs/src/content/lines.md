---
title: Lines
search: Line charts in Svelte: curves, dots and gaps
description: Draw line charts in Svelte: several lines, smooth curves and steps, dots, dashes, and gaps where values are missing.
group: Guides
---

A `Line` draws one field of your data. Add one for every series; the legend and the tooltip pick them up.

[example Simple]

## Curve

`type` decides how the points are connected. `linear` is the default. `monotone` is smooth and never rises above a point, which makes it the safest curve. Use `step` for values that jump, such as prices.

```svelte
<Line dataKey="price" type="step" />
```

## Dots

Every point gets a dot. Pass `false` to leave them out, an object to change them, or a snippet to draw your own.

```svelte
<Line dataKey="score" dot={false} />
<Line dataKey="score" dot={{ r: 5, fill: '#ff3e00' }} />
```

[example CustomDots]

`activeDot` takes the same values, for the dot under the pointer.

## Missing values

A value of `null` or `undefined` leaves a gap. With `connectNulls` the line goes on to the next value.

[example Gaps]

## Computed values

`dataKey` can be a path or a function. With a function, give the line a `name` for the legend.

```svelte
<Line dataKey="sales.total" />
<Line dataKey={(row) => row.sales - row.costs} name="Profit" />
```
