---
title: Size
search: Responsive charts in Svelte
description: Give a chart in Svelte a fixed size, or let it fill the space around it, and find out why a chart has no height and shows nothing.
group: Guides
---

## Fixed

```svelte
<LineChart {data} width={560} height={260}>
```

## Responsive

`ResponsiveContainer` measures itself and passes its size to the chart inside.

```svelte
<ResponsiveContainer width="100%" height={300}>
  <LineChart {data}>
    <Line dataKey="orders" />
  </LineChart>
</ResponsiveContainer>
```

Use `aspect` instead of `height` to keep a ratio of width to height:

```svelte
<ResponsiveContainer width="100%" aspect={16 / 9}>
```

If many charts are resized at once, `debounce={100}` waits until the size has settled.

## The chart is not visible

A height of `"100%"` needs a parent with a height of its own. If the parent takes its height from its content, both wait for each other and the result is zero. Set a height in pixels, an `aspect`, or a height on the parent.

In a flex or grid layout, give the cell `min-width: 0`. Without it, the cell does not get narrower than the chart it contains.

## Margin

`margin` is the space around the plot area and its axes. Increase it when a label at the edge is cut off.

```svelte
<LineChart {data} margin={{ top: 5, right: 30, bottom: 5, left: 0 }}>
```
