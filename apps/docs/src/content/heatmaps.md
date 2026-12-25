---
title: Heatmaps and calendars
search: Heatmaps and calendar heatmaps in Svelte
description: Show many values at a glance by colour: a heatmap of weekdays and hours, a calendar of a whole year, and a legend that explains the colours.
group: Guides
---

## Heatmap

One object for each field. `xKey` gives the column, `yKey` the row and `dataKey` the colour.

[example WeekHeatmap]

Columns and rows come in the order of the data, or in that of `xValues` and `yValues`. Fields without data stay empty. `label` writes the values into the fields, and `xTick` and `yTick` change the names at the sides.

## Calendar

`CalendarHeatmap` puts days into weeks. A `date` is a string such as `2026-03-01`, a Date or a timestamp.

[example YearCalendar]

`from` and `to` set the first and last day, `weekStart={0}` starts the week on Sunday, and `locale` translates months and days.

## Colours

- One colour gets lighter for lower values: `colors="#0c9a6f"`.
- A list goes from low to high: `colors={['#fff3c4', '#ff5a1f', '#7a1f00']}`.
- With as many numbers in `domain`, every colour gets its own value. This suits values around zero: `colors={['blue', 'white', 'red']} domain={[-1, 0, 1]}`.
- `steps` limits how many different colours there are.

CSS variables work too. `ColorLegend` takes the same props and explains the colours, and `createColorScale` gives you the function behind them.
