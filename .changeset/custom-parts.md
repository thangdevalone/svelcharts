---
'svelcharts': minor
---

More ways to make a chart your own:

- `fill` can be a gradient or a pattern in `ReferenceArea`, `ReferenceDot`, `CartesianGrid` with its stripes, `PolarGrid`, `Brush`, `Treemap`, `SunburstChart`, the nodes of a `Sankey` and the dots of a `Line`. Themes can set them as well.
- `LineDrawShape` and `AreaRevealShape` keep the entrance of a line or area with a `shape` of its own.
- `useTheme()` tells your own components the theme of the chart.
- `registerSymbol` adds a symbol by name. `emptyTheme` and `interpolate` are exported.
- `Legend` takes any handler, such as `ondblclick` or `ontouchstart`, and calls it with the entry, its index and the event. Its `content` receives `verticalAlign`.
- `CartesianGrid` has `horizontalCoordinatesGenerator` and `verticalCoordinatesGenerator`, and `Sankey` has a `dataKey` for the tooltip.

Fixed: all handlers of series and axes have the type of what they receive, the item, its index and the event. Touch handlers used to have the wrong one. The line above an `Area` with a `shape` of its own no longer appears at once, but is uncovered like any other.
