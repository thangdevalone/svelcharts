---
title: Styling and dark mode
description: Colours, CSS variables, classes and dark mode.
group: Guides
---

There is no stylesheet. Colours are props, and other SVG attributes such as `strokeWidth` or `opacity` are passed on.

## Dark mode

Use CSS variables as colours. The chart then follows your theme without being drawn again.

[example Dark]

## CSS classes

Every part takes a `class`. The class names of Recharts are there too: `recharts-line`, `recharts-cartesian-grid`, `recharts-tooltip-wrapper` and so on. Charts inherit the font of the page. In a Svelte component, wrap the selector in `:global`.

```svelte
<style>
  :global(.recharts-cartesian-axis-tick-value) {
    font-size: 12px;
  }
</style>
```

## Order

Parts are layered by kind: grid, lines, axes, active dots, tooltip. `zIndex` moves a part to another layer. Lines among themselves follow the order in your markup.
