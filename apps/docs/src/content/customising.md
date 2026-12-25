---
title: Customising
search: Customise charts in Svelte
description: Change a chart one step at a time: colours, your own tooltip and legend, your own shapes for bars and dots, and whole components inside a chart.
group: Guides
---

There are several ways to change a chart. Start with the first one and go on only when it is not enough.

## 1. Props

Colours and widths are props. So are other SVG attributes, such as `strokeDasharray` or `opacity`: a part passes them on to its shape.

```svelte
<Line dataKey="orders" stroke="#ff3e00" strokeWidth={2} strokeDasharray="4 4" />
```

Leave a part out, or set it to `false`, and it is gone. A quiet chart often looks better than a full one:

```svelte
<XAxis dataKey="day" axisLine={false} tickLine={false} />
<YAxis hide />
```

The `fill` of a series can be a gradient or a pattern. The legend shows it as well, and the tooltip uses the plain `color`. The same works for `ReferenceArea`, `ReferenceDot`, `CartesianGrid`, `PolarGrid`, `Brush`, `Treemap`, `SunburstChart`, the `node` of a `Sankey`, and the `dot` of a `Line`.

[example Patterns]

There are `gradients` that fade in four directions, and `patterns` with stripes, grids, dots and symbols. An object of your own works too: `pattern({ width: 6, height: 6, path: 'M0 3H6', strokeWidth: 1 })`. For everything else, define it in SVG inside the chart and use its id:

[example GradientArea]

## 2. Rounded corners

`radius` on a `Bar` is one number for all corners, or a list of four: top left, top right, bottom right, bottom left. The list `[8, 8, 0, 0]` rounds the tops.

[example RoundedBars]

A bar whose value is a list of two numbers floats. Give it a radius of half its `barSize`, and both ends are round.

[example FloatingBars]

In a stack, `radius` would round every single bar. Put the bars into a `BarStack` to round the stack as a whole.

[example RoundedStack]

## 3. Colours in the data

`fill` in a data entry wins over the `fill` of the series, and can be a gradient or a pattern as well.

[example BarColors]

## 4. CSS variables and classes

A colour can be a CSS variable. The chart then follows your theme, and dark mode needs no code of its own.

```svelte
<Line dataKey="load" stroke="var(--chart-1)" />
```

Parts such as `Line`, `Bar` or `ReferenceLine` take a `class`, and nearly every element has a fixed one that starts with `recharts-`. With these you can use everything CSS has to offer, such as `:hover` and transitions. Note that CSS wins over attributes such as `fill`. See [styling](/docs/styling/) for examples.

## 5. Objects for the smaller parts

Some props stand for a part of their own: `dot`, `activeDot`, `activeBar`, `background`, `label`, `tick`, `cursor`. They take `true` or `false`, or an object with attributes.

```svelte
<Line dataKey="score" dot={{ r: 5, fill: '#fff' }} activeDot={{ r: 8 }} />
<XAxis dataKey="day" tick={{ fill: '#66718a', fontSize: 12 }} />
```

[example ProgressBars]

## 6. Snippets that replace a part

When attributes are not enough, draw the part yourself. Write a snippet with the name of the prop inside the component. It receives what the chart knows: the place, the colours and the data entry as `payload`.

[example BarShape]

Draw SVG elements in these snippets. Only the `content` of a `Tooltip` and of a `Legend` is HTML, where you can use buttons, tables and your own components.

[example TooltipRows]

[example OwnLegend]

| Snippet             | Goes into        | Draws                                |
| ------------------- | ---------------- | ------------------------------------ |
| `dot`, `activeDot`  | `Line`, `Area`   | A point, and the one at the pointer  |
| `activeShape`       | `Scatter`        | The point under the pointer          |
| `shape`             | `Bar`, `Scatter` | A bar or a point                     |
| `shape`             | `Line`, `Area`   | The line, or the filling             |
| `activeBar`         | `Bar`            | The bar at the pointer               |
| `background`        | `Bar`            | What is behind a bar                 |
| `tick`              | `XAxis`, `YAxis` | The label of a tick                  |
| `content`           | `LabelList`      | The label of a shape                 |
| `content`, `cursor` | `Tooltip`        | The box, and the line at the pointer |
| `content`           | `Legend`         | The list of the series               |

A symbol of your own needs no snippet. Register it once, and use its name for `dot`, `legendType` and the `shape` of a `Scatter`:

```ts
import { registerSymbol } from 'svelcharts';

registerSymbol('slab', {
  draw(path, size) {
    const width = Math.sqrt(size * 3); // `size` is the area
    path.rect(-width / 2, -width / 6, width, width / 3);
  },
});
```

## 7. Your own components

For something that no part offers, write a component and put it inside the chart. Functions such as `useXAxisScale` and `usePlotArea` tell it where to draw, and it follows when the data or the size changes. The guide [Your own parts](/docs/hooks/) shows how.

[example Threshold]
