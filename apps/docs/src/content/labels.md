---
title: Labels and references
search: Chart labels, reference lines and error bars in Svelte
description: Add titles to axes, values to bars and points, lines at a limit, marked areas and error bars to a chart in Svelte.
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

[example BarLabels]

Labels appear when the animation has finished.

## Readable on top of lines

`background` puts a box behind a label: `true` for one in the colour of the page, or an object with attributes and a `padding`. The boxes are below all labels, so they cover no text. `halo` draws an outline around the letters instead.

[example LabelBackgrounds]

## Limits and marked areas

`ReferenceLine`, `ReferenceArea` and `ReferenceDot` take values of the axes, not pixels.

This chart has a line for a limit:

[example Composed]

```svelte
<ReferenceArea x1="Mar" x2="May" label="Sale" />
<ReferenceDot x="Apr" y={148} r={6} fill="red" />
```

And this one an area for a period, and a dot with a note:

[example Annotation]

What lies outside of the axes is not drawn. `ifOverflow="extendDomain"` makes the axis longer instead.

## Error bars

Place an `ErrorBar` inside a `Line`, `Bar` or `Scatter`. The error is one number, or a list of two: below and above.

[example ErrorBars]
