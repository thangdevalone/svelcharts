---
title: Brush and synchronised charts
description: Show a part of the data, and connect several charts.
group: Guides
---

## Brush

A `Brush` below the chart chooses which part of the data to show. Drag its handles or the part between them, with a mouse or a finger.

[example BrushChart]

`dataKey` is the field to show at the ends. The chart inside of the brush is optional. It draws all of the data and follows the axes of the chart around it.

`startIndex` and `endIndex` say where to begin. If you change them later, the brush moves. `onChange` tells you what is chosen:

```svelte
<Brush dataKey="day" onChange={({ startIndex, endIndex }) => save(startIndex, endIndex)} />
```

With the keyboard, both handles can be focused and moved with the left and right arrow keys.

## Synchronised charts

Charts with the same `syncId` show their tooltip at the same point, and brushes move all of them. They can be anywhere on the page.

[example SyncedCharts]

The point is found by its position in the data. If the charts have different data, use `syncMethod="value"`, which looks for the same value on the axis, or a function that returns an index:

```svelte
<LineChart {data} syncId="server" syncMethod={(ticks, active) => findNearest(ticks, active.activeLabel)} />
```
