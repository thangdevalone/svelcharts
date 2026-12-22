---
title: Legend
description: Place the legend, change its entries, and let it hide lines.
group: Guides
---

`<Legend />` lists the lines by their `name`, or their `dataKey` if they have none. It takes its space from the plot area.

```svelte
<Legend verticalAlign="top" align="right" iconType="circle" />
```

`position` places it by name, for example `"top"` or `"insideTopRight"`. `formatter` changes the text of an entry. `legendType="none"` on a line keeps that line out.

## Hide lines on click

A line with `hide` stays in the legend, greyed out. Legend entries react to the mouse only, so offer a control for the keyboard as well, such as the checkboxes here.

[example LegendToggle]

## Your own legend

The `content` snippet receives the entries as `payload`.

```svelte
<Legend>
  {#snippet content({ payload })}
    {#each payload as entry (entry.value)}
      <span style:color={entry.color}>{entry.value}</span>
    {/each}
  {/snippet}
</Legend>
```
