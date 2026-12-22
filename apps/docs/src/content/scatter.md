---
title: Scatter and bubbles
description: Points by two or three values.
group: Guides
---

In a `ScatterChart`, the axes say which fields to use, and both are number axes. Every `Scatter` can have data of its own.

[example Bubbles]

## Size

`ZAxis` gives points a size by a third field. `range` is the area of the smallest and the largest point in square pixels. Without a `ZAxis`, all have 64.

## Symbols

`shape` is `circle`, `cross`, `diamond`, `square`, `star`, `triangle` or `wye`, or a snippet that draws the point. `activeShape` is for the point under the pointer.

## A line through the points

`line` connects them in the order of the data. With `lineType="fitting"` it is the straight line that fits them best.

```svelte
<Scatter data={points} fill="#1f63d0" line lineType="fitting" />
```
