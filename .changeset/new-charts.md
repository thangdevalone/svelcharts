---
'svelcharts': minor
---

New charts, which Recharts does not have:

- `Candlestick` for prices and `BoxPlot` for distributions are series like `Bar`: they work in every chart with axes. A `BoxPlot` calculates quartiles and outliers from raw numbers.
- `Heatmap` and `CalendarHeatmap` colour fields by their values, with `ColorLegend` to explain the colours.
- Maps from `svelcharts/map`: `MapChart` with `MapDots`, `MapRegions`, `MapMarkers` and `MapLines`. All countries are included, and `geography` takes your own GeoJSON.

All of them are in `svelcharts/legacy` and `svelcharts/legacy/map` as well.
