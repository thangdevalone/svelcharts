---
title: Styling and dark mode
search: Style charts in Svelte, with CSS variables and dark mode
description: Give charts in Svelte your own colours with props, CSS variables and classes, and let them follow the dark mode of your page.
group: Guides
---

There is no stylesheet. Colours are props, and other SVG attributes such as `strokeWidth` or `opacity` are passed on. To change the shape of a part or replace it, see [customising](/docs/customising/).

## Dark mode

Use CSS variables as colours. The chart then follows your theme without being drawn again.

[example Dark]

## CSS classes

The chart, the series, the axes and the references take a `class`. The class names of Recharts are there too: `recharts-line`, `recharts-cartesian-grid`, `recharts-tooltip-wrapper` and so on. In a Svelte component, wrap the selector in `:global`. The box around a tooltip or a legend takes a `wrapperStyle` instead.

```svelte
<style>
  :global(.recharts-cartesian-axis-tick-value) {
    font-size: 12px;
  }
</style>
```

Charts inherit the font of the page.

## Order

Parts are layered by kind: grid, lines, axes, active dots, tooltip. `zIndex` moves a part to another layer. Lines among themselves follow the order in your markup.
