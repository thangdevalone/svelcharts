---
title: Legend
search: Chart legend in Svelte: place, style and hide lines
description: Place the legend of a chart in Svelte, change its entries or draw your own, and let readers hide and show lines with a click.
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

Any handler on a `Legend` receives the entry, its index and the DOM event:

```svelte
<Legend ondblclick={(entry, index, event) => showOnly(entry.dataKey)} />
```

## Your own legend

The `content` snippet receives the entries as `payload`, and `align`, `verticalAlign` and `layout`. It is HTML, so the entries can be buttons.

[example OwnLegend]
