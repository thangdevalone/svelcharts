---
title: Troubleshooting
search: Troubleshooting: when a chart does not show
description: Why a chart in Svelte is empty, has the wrong size or cuts off its labels, and other common problems with their solutions.
group: Help
---

## The chart is empty

- **No size.** Set `width` and `height`, or see [size](/docs/sizing/#the-chart-is-not-visible).
- **Numbers as text.** Values such as `"12"` from a CSV file or an API have to be numbers. Convert them with `Number()`.
- **Wrong `dataKey`.** It has to match the field name exactly.

## The first or last label is cut off

Add some `margin` to the chart, or `padding={{ left: 20, right: 20 }}` to the axis.

## Some labels are missing

They would overlap. Set `interval={0}` to show them all, and make room with `angle`, `height` or a shorter `tickFormatter`.

## My change to the data has no effect

If the data is in `$state.raw`, assign a new array instead of changing the old one.

## "There is no scale called time"

Pass the scale as an object, or register it first. See [other scales](/docs/axes/#other-scales).

## A hydration warning in the console

The server and the browser had different data. Random numbers and local time are the usual reasons. See [server rendering](/docs/ssr/).

## Errors about `$props`, `$derived` or `{const …}` while building

Your Svelte is older than 5.58.1. Update it, or with Svelte 3 and 4 import from [`svelcharts/legacy`](/docs/older-svelte/).

## Something else

Search the [issues](https://github.com/thangdevalone/svelcharts/issues) or open a new one. A small example that shows the problem helps the most.
