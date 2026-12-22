---
title: Legend
description: Place the legend, change its entries, and let it hide lines.
group: Guides
---

`<Legend />` lists the series by their `name`, or their `dataKey` if they have none. It takes its space from the plot area.

```svelte
<Legend verticalAlign="top" align="right" iconType="circle" />
```

`position` places it by name, for example `"top"` or `"insideTopRight"`. `formatter` changes the text of an entry. `legendType="none"` on a series keeps it out.

## Hide lines on click

A series with `hide` stays in the legend, greyed out. Legend entries react to the mouse only, so offer a control for the keyboard as well, such as the checkboxes here.

[example LegendToggle]

## Your own legend

The `content` snippet receives the entries as `payload`. It is HTML, so the entries can be buttons.

[example OwnLegend]
