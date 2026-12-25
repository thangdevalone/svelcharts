---
title: Candlesticks and box plots
search: Candlestick charts and box plots in Svelte
description: Draw share prices as candlesticks with volume, and distributions as box plots with quartiles and outliers that are calculated from raw numbers.
group: Guides
---

Both are series like `Bar`. They work in any chart with axes, next to lines, in a `Brush` and with synchronised charts.

## Candlesticks

`Candlestick` reads `open`, `high`, `low` and `close`. If your data calls them something else, set `openKey`, `highKey`, `lowKey` and `closeKey`.

[example Candles]

Let the value axis start near the prices with `domain={['auto', 'auto']}`. Otherwise it starts at zero, and the candles are flat.

`upColor` and `downColor` set the colours. Green and red look the same to many people: `hollow` draws candles that went up as an outline. For an average, add a `Line` with a field that you calculate.

## Box plots

The `dataKey` of a `BoxPlot` points to a list of numbers. The rest is calculated.

[example BoxPlots]

- The box goes from the lower to the upper quartile, so half of the values are in it. Between two values, quartiles are interpolated as in NumPy, R and Excel.
- The whiskers end at the last value within 1.5 lengths of the box. `whiskers` changes that, and `whiskers={Infinity}` goes to the lowest and highest value.
- What is beyond is an outlier, and drawn as a point.

If you know the numbers already, pass `{ min, q1, median, q3, max, outliers }` instead of a list. `getBoxStats` does the calculation for your own use. `layout="vertical"` on the chart draws the boxes from left to right.

`names` translates the rows of the tooltip for both.
