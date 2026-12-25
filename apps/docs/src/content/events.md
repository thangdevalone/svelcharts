---
title: Events
search: Chart events in Svelte: clicks and hover
description: React to clicks, touches and movement on a chart in Svelte, and find out which point, bar or series the reader has chosen.
group: Guides
---

Handlers on the chart receive the active point first, and the DOM event second.

[example ClickPoint]

| Field                | Contents                       |
| -------------------- | ------------------------------ |
| `activeLabel`        | Value on the category axis     |
| `activeTooltipIndex` | Index of the point in the data |
| `isTooltipActive`    | Whether a point is active      |
| `activeCoordinate`   | Its position in pixels         |

Charts take `onclick`, `ondblclick`, `oncontextmenu`, `onmousedown`, `onmouseup`, `onmousemove`, `onmouseenter`, `onmouseleave`, `ontouchstart`, `ontouchmove` and `ontouchend`.

## Handlers on a series

Handlers on a `Bar` or a `Scatter` receive the bar or the point first, then its index and the DOM event. The data entry is its `payload`. This goes for every kind of event, such as `ontouchstart`.

```svelte
<Bar dataKey="value" onclick={(bar, index, event) => select(bar.payload)} />
```

Handlers on a `Line` are those of its SVG path, and receive the DOM event alone. A thin line is hard to hit, so prefer the chart, or a dot that you draw with a snippet.
