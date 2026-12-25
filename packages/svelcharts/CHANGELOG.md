# svelcharts

## 0.9.0

### Minor Changes

- 6a7d2e9: Charts are 15% smaller: a line chart with axes, grid and tooltip is 50 KB with gzip instead of 59 KB, as fast as before. `d3-shape` and `es-toolkit` are no longer installed with svelcharts. Curves and symbols of d3 still work. If you import from `d3-shape` yourself, install it in your app.

## 0.8.0

### Minor Changes

- 27f8163: Something can travel along the lines of a map or globe: `<MapLines flow="comet">`, `"dots"` or `"dashes"`, with `flowDirection` and `flowSpeed`.
  
  In a theme, the names of `MapMarkers` have an outline in the colour of the page, so that no line crosses them out.
  
  Maps that the reader can zoom become flat while zooming, like a street map, so that countries far from the middle no longer lean. A map of a part of the world is drawn around its own middle for the same reason. Fine borders are there as soon as the reader zooms.
  
  Names of `MapMarkers` go where they cover no marker and no other name. Where there is no room, the ones of small markers are left out until the reader zooms in. Markers have a thinner outline by default (`strokeWidth={1}`), ones with a value are a little less transparent, and names have 11 pixels.
  
  The islands of Hoàng Sa and Trường Sa are drawn one by one, and large enough to be found on every map. `MapDots` of a part of the world follows the fine borders.
  
  Every country has a dot in `MapDots`, however small it is. When the reader zooms, the dots become finer, and hairlines show where a country ends. `borders` sets that yourself. A map can be zoomed 20 times by default, and ten more places are known, from Gibraltar to Tuvalu.

## 0.7.0

### Minor Changes

- a5d1a85: Maps have borders that are ten times finer as soon as the reader comes close, with small bays, river mouths and islands. They are in a file of their own, which is loaded only then. `loadDetailedWorld()` returns them for your own use.
  
  A tooltip no longer stays when its country has been moved out of the map.

## 0.6.0

### Minor Changes

- 59beb24: `MapDots` is far more detailed: about 200 dots across the world, whatever the width of the map. A dot now stands for the land around it, so narrow land and small islands no longer disappear. `spacing` sets the distance yourself.
- 59beb24: A globe: `GlobeChart` from `svelcharts/map` takes the same parts as `MapChart` and turns by itself and by hand.
  
  New themes `modernLight`, `modernDark` and `modernAuto`, which follows the page. With them, the names of a `Sankey` are next to its nodes. The buttons of a map and the names at axes without a line now follow the theme, and a text keeps the `fontSize` that it asks for.
  
  Maps use the projection `naturalEarth` by default. Set `projection="equalEarth"` for the one from before.

### Patch Changes

- Data from others is safer: a `style` or colour in a data entry can no longer make the browser load something from another server, or add CSS of its own. Colours and `url(#gradient)` in the data work as before, and so does everything in a prop or a `<Cell>`.
- A `CalendarHeatmap` shows 100 years at most, so that one wrong date does not freeze the page. A `Heatmap` with more than 100,000 fields draws only those with data.
- A chart that was clicked gets no frame when Ctrl, Shift or Alt is pressed, for example to zoom a map.

## 0.5.0

### Minor Changes

- 7b91e8d: A `Treemap` appears in 0.6 seconds with its tiles in their place. They used to slide over each other from the left for 1.5 seconds, as in Recharts. A `Heatmap` appears as a soft wave.
  
  `Pie`, `Radar`, `RadialBar` and `Funnel` appear in 0.8 seconds and at once. A `Pie` or `Funnel` used to stay empty for 0.4 seconds first and then take 1.5. Set `animationBegin` and `animationDuration` to go back.
- 7b91e8d: `<MapChart zoomable>` lets the reader zoom and move a map: with two fingers, a double click, buttons, or Ctrl and the wheel. One finger scrolls the page until the reader has zoomed in.

### Patch Changes

- 7b91e8d: The tooltip of a `FunnelChart` appears again when the data is given to `<Funnel>` and not to the chart.

## 0.4.0

### Minor Changes

- 43ef82b: New charts, which Recharts does not have:
  
  - `Candlestick` for prices and `BoxPlot` for distributions are series like `Bar`: they work in every chart with axes. A `BoxPlot` calculates quartiles and outliers from raw numbers.
  - `Heatmap` and `CalendarHeatmap` colour fields by their values, with `ColorLegend` to explain the colours.
  - Maps from `svelcharts/map`: `MapChart` with `MapDots`, `MapRegions`, `MapMarkers` and `MapLines`. All countries are included, Vietnam with Hoàng Sa and Trường Sa, and `geography` takes your own GeoJSON.
  
  All of them are in `svelcharts/legacy` and `svelcharts/legacy/map` as well.

### Patch Changes

- 43ef82b: A click on a chart no longer draws a black frame around it. The frame still shows where you are when you use the keyboard. `svelcharts/legacy` now also works in an app with Svelte 5, apart from `svg` and `html`.

## 0.3.0

### Minor Changes

- 4735cca: More ways to make a chart your own:
  
  - `fill` can be a gradient or a pattern in `ReferenceArea`, `ReferenceDot`, `CartesianGrid` with its stripes, `PolarGrid`, `Brush`, `Treemap`, `SunburstChart`, the nodes of a `Sankey` and the dots of a `Line`. Themes can set them as well.
  - `LineDrawShape` and `AreaRevealShape` keep the entrance of a line or area with a `shape` of its own.
  - `useTheme()` tells your own components the theme of the chart.
  - `registerSymbol` adds a symbol by name. `emptyTheme` and `interpolate` are exported.
  - `Legend` takes any handler, such as `ondblclick` or `ontouchstart`, and calls it with the entry, its index and the event. Its `content` receives `verticalAlign`.
  - `CartesianGrid` has `horizontalCoordinatesGenerator` and `verticalCoordinatesGenerator`, and `Sankey` has a `dataKey` for the tooltip.
  
  Fixed: all handlers of series and axes have the type of what they receive, the item, its index and the event. Touch handlers used to have the wrong one. The line above an `Area` with a `shape` of its own no longer appears at once, but is uncovered like any other.
- 2c50521: Charts for Svelte 3 and 4: import from `svelcharts/legacy`. All components are there with the same props, also on the server. `svg` and `html` turn your own components into shapes and tooltips. See [Svelte 3 and 4](https://svelcharts.vercel.app/docs/older-svelte/).
  
  With Svelte 5, version 5.58.1 is enough. It used to be 5.63.
- 86b0bca: A new look for the tooltip: `<Tooltip variant="card" />` has a mark, a name and a value in each row. `indicator` chooses the mark, `hideLabel` leaves out the heading, and CSS variables such as `--tooltip-background` set the colours. `TooltipCard` is the same box for your own `content`.
  
  With `smooth`, which the card has by default, the cursor glides from point to point, and the box fades in at its place instead of flying in from the last one.

## 0.2.0

### Minor Changes

- 7de23f7: The `fill` of a series, a data entry or a theme can be a gradient or a pattern: `fill={{ color: 'teal', definition: pattern(patterns.diagonal) }}`. New exports: `pattern`, `patterns`, `linearGradient`, `gradients`.
  
  `Label`, `LabelList` and `Text` take a `background`, a box behind the text. Themes can set it for all labels.
- 6170cb7: A fifth less code in the browser: a line chart is 46 KB with gzip, one with axes, tooltip and legend 60 KB. The scales `linear`, `band`, `point`, `log`, `pow`, `sqrt` and `symlog` are now part of svelcharts, with the same results as those of d3-scale. **If you import from `d3-scale`, for example `scaleTime`, install it yourself:** it no longer comes along.

### Patch Changes

- e71133c: A finger that moves sideways over a chart with a tooltip no longer makes Chrome on Android go back to the previous page. Charts in a box that scrolls sideways can still be scrolled. The handles of a `Brush` can be caught with a finger that lands next to them.

## 0.1.0

### Minor Changes

- 91c8acc: `Brush`, also with a small chart inside. Charts with the same `syncId` share their tooltip and brush. The tooltip follows a finger. New for your own components inside a chart: `useXAxisScale` and 20 more functions, `ZIndexLayer` and `DefaultZIndexes`.
- 5df4cd4: `FunnelChart`, `Treemap`, `Sankey` and `SunburstChart`, with `Funnel` and `Trapezoid`. Their tooltips can be reached with the arrow keys as well.
- 28c3702: `PieChart`, `RadarChart` and `RadialBarChart`, with `Pie`, `Radar`, `RadialBar`, `PolarGrid`, `PolarAngleAxis`, `PolarRadiusAxis`, `Sector` and `Polygon`. Labels can sit outside of a sector or follow its arc, and the tooltip has a round cursor.
- aa79d7c: A look for the whole chart: `theme` on every chart or `<ThemeProvider>` around them, with `lightTheme`, `darkTheme` and `autoTheme`. `rounded` gives bars, lines, sectors and the tooltip round shapes, alone or together with a theme. `Line` and `Area` take a `shape` snippet, and `Cell` styles single shapes as in Recharts.
- New charts: `BarChart`, `AreaChart`, `ScatterChart` and `ComposedChart`, with `Bar`, `BarStack`, `Area`, `Scatter` and `ZAxis`. New parts for all of them: `Label`, `LabelList`, `ReferenceLine`, `ReferenceArea`, `ReferenceDot`, `ErrorBar` and `Rectangle`. Axes take a `label` as their title.

### Patch Changes

- 2d1c3c8: A series, axis or other part that takes the place of another one in the same update, through `{#if}`/`{:else}` or `{#key}`, is drawn. It used to be missing from then on.

## 0.0.2

### Patch Changes

- 97d6e36: A click right after a movement, which is what a tap on a phone looks like, reports the point under the pointer. It used to report the one before.
- 97d6e36: `scale={scaleTime()}` is accepted by TypeScript. The links in the README lead to the new website.

## 0.0.1

### Patch Changes

- First release: `LineChart` with `Line`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend` and `ResponsiveContainer`.
