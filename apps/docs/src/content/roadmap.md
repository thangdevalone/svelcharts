---
title: Roadmap
search: Roadmap: what works today and what comes next
description: Which charts and features of svelcharts work today, how they are tested against Recharts, and what is still to come before version 1.0.
group: Help
---

svelcharts is young. Until version 1.0, a release may change how something works; the [changelog](/docs/changelog/) says so.

|                                                                  | Status     |
| ---------------------------------------------------------------- | ---------- |
| Line, bar, area, scatter and composed charts                     | Ready      |
| Pie, radar and radial bar charts                                 | Ready      |
| Funnel, treemap, sankey and sunburst charts                      | Ready      |
| Candlesticks, box plots, heatmaps, calendars and maps            | Ready      |
| Axes, grid, tooltip, legend, labels, reference lines, error bars | Ready      |
| Brush, synchronised charts, touch, functions for your own parts  | Ready      |
| Themes: light, dark, automatic, rounded                          | Ready      |
| Backgrounds of labels, gradients and patterns, also in themes    | Ready      |
| Svelte 3, 4 and 5                                                | Ready      |
| Chrome, Firefox and WebKit, the engine of Safari                 | Tested     |
| Tests on real phones and with screen readers                     | Before 1.0 |

## How it is tested

The same chart is drawn by Recharts and by svelcharts in a browser, and the shapes have to agree to 0.01 pixels. This runs on every change, for more than 750 drawings, with and without a theme. Another test installs the package in a new SvelteKit app and checks the server output, hydration and updates. And one looks into the memory of the browser: when charts go away, nothing of them stays behind.

All of this runs in Chrome, Firefox and WebKit, the engine of Safari. Swipes with a finger are tested in Chrome as on an Android phone. Real phones and screen readers have not been tested yet.

## Help out

Bug reports are welcome on [GitHub](https://github.com/thangdevalone/svelcharts/issues). To work on the code, see [the guide for contributors](https://github.com/thangdevalone/svelcharts/blob/main/CONTRIBUTING.md).
