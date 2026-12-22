---
title: Labels and references
description: Titles of axes, values on shapes, limits, marked areas and error bars.
group: Guides
---

## Titles of axes

`label` is text or the attributes of a `Label`. The axis does not grow for it, so set `height` or `width`, or use `"auto"`.

```svelte
<XAxis dataKey="sample" height={50} label={{ value: 'Sample', position: 'insideBottom' }} />
<YAxis label={{ value: 'Growth', angle: -90, position: 'insideLeft' }} />
```

## Values on shapes

`label` on a series writes the value next to each shape. For another field, or several labels, put a `LabelList` inside.

```svelte
<Bar dataKey="value" label={{ position: 'top' }} />

<Bar dataKey="value">
  <LabelList dataKey="name" position="insideBottom" fill="white" />
</Bar>
```

Labels appear when the animation has finished.

## Limits and marked areas

`ReferenceLine`, `ReferenceArea` and `ReferenceDot` take values of the axes, not pixels.

[example Composed]

```svelte
<ReferenceArea x1="Mar" x2="May" label="Sale" />
<ReferenceDot x="Apr" y={148} r={6} fill="red" />
```

What lies outside of the axes is not drawn. `ifOverflow="extendDomain"` makes the axis longer instead.

## Error bars

Place an `ErrorBar` inside a `Line`, `Bar` or `Scatter`. The error is one number, or a list of two: below and above.

[example ErrorBars]
