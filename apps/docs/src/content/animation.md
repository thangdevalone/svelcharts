---
title: Animation
search: Animate charts in Svelte
description: Set the timing of chart animations in Svelte, respect reduced motion, and choose how points move from the old to the new place when the data changes.
group: Guides
---

A line draws itself when it appears, and moves from its old shape to the new one when its data changes.

[example LiveData]

```svelte
<Line dataKey="value" animationDuration={400} animationEasing="ease-out" />
<Line dataKey="value" isAnimationActive={false} />
```

## When it stays still

By default, nothing moves if

- the visitor has asked their system for less motion,
- the line has more than 1,000 points with dots, or 10,000 without,
- the chart came from the server, in which case only its entrance is skipped.

`isAnimationActive={true}` animates regardless, reduced motion included, so use it with care.

## With a shape of your own

A `shape` snippet replaces the line or the filling, and with it the way it appears. `LineDrawShape` and `AreaRevealShape` are the shapes that are drawn by default. Use them in your snippet to keep the entrance:

```svelte
<Line dataKey="value">
  {#snippet shape(props)}
    <LineDrawShape {...props} strokeWidth={8} strokeOpacity={0.2} />
    <LineDrawShape {...props} />
  {/snippet}
</Line>
```

For an entrance of your own, use `revealed`. It goes from 0 to 1 while the line appears.

## Which point goes where

When the number of points changes, old and new points are paired by position. For a window that slides over time, pair them by their key, so that the line moves sideways instead of changing shape:

```svelte
<script>
  import { matchByDataKey } from 'svelcharts';
</script>

<Line dataKey="value" animationMatchBy={matchByDataKey('timestamp')} />
```

`matchAppend` is for data that only grows at the end. `matchByIndex` is the default.
