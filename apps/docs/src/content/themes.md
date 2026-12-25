---
title: Themes and rounded style
search: Chart themes for Svelte: light, dark and rounded
description: Give all charts in a Svelte app one look with a theme: light, dark, rounded, or one that follows the page. Change a theme or make your own.
group: Guides
---

Without a theme, charts look like those of Recharts. A theme sets colours, lines and corners for a whole chart. What you set on a part always wins.

[example RoundedTheme]

## For one chart, or for all

```svelte
<BarChart {data} theme={rounded}>
```

```svelte
<script>
  import { darkTheme, rounded, ThemeProvider } from 'svelcharts';
</script>

<ThemeProvider theme={{ ...darkTheme, ...rounded }}>
  <!-- all charts in here -->
</ThemeProvider>
```

A `theme` on a chart replaces the one around it, and `theme={null}` turns it off.

## The modern look, light and dark

`modernLight` and `modernDark` look like the charts on this website: no lines at the axes, a quiet grid, round corners, and colours that also colour-blind readers can tell apart.

```svelte
<BarChart {data} theme={modernDark}>
```

`modernAuto` is one of the two, as the page asks for. Tell the browser that your page has both, and it changes together with the system, without drawing anything again:

```css
:root {
  color-scheme: light dark;
  background: light-dark(#fff, #14161f);
}
```

For a switch of your own, set `color-scheme` to `light` or `dark` on `<html>`. The button in the header of this website does that.

## What there is

| Theme         | Effect                                                               |
| ------------- | -------------------------------------------------------------------- |
| `modernLight` | The look of this website                                             |
| `modernDark`  | The same on a dark page                                              |
| `modernAuto`  | One of the two, as the page asks for                                 |
| `lightTheme`  | Colours for a light page. Series get different colours by themselves |
| `darkTheme`   | Colours for a dark page                                              |
| `autoTheme`   | One of the two, as the visitor's system asks for                     |
| `rounded`     | Round bars, line ends, sectors and tooltips. Changes no colour       |
| `emptyTheme`  | No look at all, to start from scratch                                |

`rounded` rounds the ends of bars that point away from the axis, and only the outer end of a stack. It leaves treemaps, sankeys and funnels as they are.

## Your own theme

A theme is an object. Take one and change what you need:

```ts
import { lightTheme, rounded, type ChartTheme } from 'svelcharts';

export const ourTheme: ChartTheme = {
  ...lightTheme,
  ...rounded,
  shape: { ...rounded.shape, barRadius: 10 },
};
```

`graphicalItems` lists the colours of the series, one after the other. A `fill` there can be a gradient or a pattern, and `label` sets the text and the `background` of their labels:

```ts
const stripes = pattern(patterns.diagonal);

export const printTheme: ChartTheme = {
  ...lightTheme,
  graphicalItems: [
    { fill: '#ff3e00', stroke: '#ff3e00', label: { background: true } },
    { fill: { color: '#22262f', definition: stripes }, stroke: '#22262f' },
  ],
};
```
