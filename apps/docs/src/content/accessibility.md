---
title: Accessibility
description: Keyboard control, screen readers and motion.
group: Guides
---

## Keyboard

A chart can be focused with Tab. This is on by default and needs a `<Tooltip />` to show the values.

| Key                  | Effect                       |
| -------------------- | ---------------------------- |
| Left and right arrow | Previous and next point      |
| Enter                | Closes and opens the tooltip |
| Escape               | Closes the tooltip           |

The handles of a [brush](/docs/zoom/) are sliders of their own, which move with the same arrow keys.

Set `accessibilityLayer={false}` for charts that are decoration only.

## Screen readers

Give every chart a `title`, and a `desc` if there is more to say. The values of the active point are announced as it changes.

```svelte
<LineChart {data} title="Orders per day" desc="Orders rose from 12 on Monday to 31 on Friday.">
```

For figures that people need exactly, put a table next to the chart.

## Colour

Do not rely on colour alone. Tell lines apart with `strokeDasharray` or `dot="square"` as well, and bars with a [pattern](/docs/customising/), and check the contrast with your background: the default grey of the grid is light on purpose.

## What has been tested

Keyboard control and announcements are covered by automated tests in Chrome, Firefox and WebKit. The library has not been checked with real screen readers yet. If something is wrong, please [report it](https://github.com/thangdevalone/svelcharts/issues).
