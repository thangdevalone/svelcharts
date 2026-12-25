---
title: Pies, radars and rings
search: Pie, donut, radar and gauge charts in Svelte
description: Draw pie and donut charts, gauges, radar charts and round bars in Svelte, with labels, gaps, rounded corners and a total in the middle.
group: Guides
---

## Pie and donut

`Pie` takes a `dataKey` for the size of a sector. The name comes from the field `name`, or the one in `nameKey`. Give every entry a `fill`, because without one all sectors look the same.

[example Donut]

`innerRadius` makes a donut. `paddingAngle` leaves gaps and `cornerRadius` rounds the corners. Radii are in pixels, or a percentage of the largest that fits.

## Labels

`label` writes the values around the pie. With `formatter` you decide what to write. The second argument knows the share as `percent`.

[example PieLabels]

With a `position`, such as `label={{ position: 'inside' }}`, the labels sit in the sectors.

## Part of a circle

Angles are in degrees. 0 is on the right, 90 at the top. A gauge is a pie from 180 to 0:

[example Gauge]

## Radar

A radar compares several values of a few things. `PolarAngleAxis` names the values, `PolarRadiusAxis` shows the scale.

[example RadarCompare]

## Round bars

Without a `PolarAngleAxis` the longest bar fills the circle. To show shares of 100, set its domain.

[example RadialGoals]
