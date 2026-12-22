---
title: Animation
description: Timing, reduced motion, and how points move when data changes.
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

## Which point goes where

When the number of points changes, old and new points are paired by position. For a window that slides over time, pair them by their key, so that the line moves sideways instead of changing shape:

```svelte
<script>
  import { matchByDataKey } from 'svelcharts';
</script>

<Line dataKey="value" animationMatchBy={matchByDataKey('timestamp')} />
```

`matchAppend` is for data that only grows at the end. `matchByIndex` is the default.
