---
title: Funnel, treemap, sankey, sunburst
search: Funnel, treemap, Sankey and sunburst charts in Svelte
description: Show the steps of a process as a funnel, sizes as a treemap, flows as a Sankey diagram, and hierarchies as a sunburst, all in Svelte.
group: Guides
---

## Funnel

Steps of a process, each as wide as its value.

[example FunnelSteps]

## Treemap

Tiles as large as their values, grouped by `children`. By default it writes the names and colours the groups in turn, with the colours of `colorPanel`. The `content` snippet draws the tiles instead, here only those without `children`. `type="nest"` shows one level at a time, and a click opens a tile.

[example TreemapDisk]

## Sankey

Flows between nodes. A link names its `source` and `target` by their position in the list of nodes.

[example SankeyBudget]

`node` and `link` take attributes, or snippets that draw them.

## Sunburst

A hierarchy in rings, from the inside out. The value of a sector should be at least the sum of its children.

[example SunburstSales]
