---
title: Roadmap
description: What works today and what comes next.
group: Help
---

svelcharts is young. Until version 1.0, a release may change how something works; the [changelog](/docs/changelog/) says so.

|                                                                  | Status     |
| ---------------------------------------------------------------- | ---------- |
| Line, bar, area, scatter and composed charts                     | Ready      |
| Pie, radar and radial bar charts                                 | Ready      |
| Funnel, treemap, sankey and sunburst charts                      | Ready      |
| Axes, grid, tooltip, legend, labels, reference lines, error bars | Ready      |
| Brush, synchronised charts, touch, functions for your own parts  | Ready      |
| Themes: light, dark, automatic, rounded                          | Ready      |
| Backgrounds of labels, gradients and patterns in themes          | Planned    |
| Tests in Firefox, Safari, on phones and with screen readers      | Before 1.0 |

## How it is tested

The same chart is drawn by Recharts and by svelcharts in a browser, and the shapes have to agree to 0.01 pixels. This runs on every change, for more than 700 drawings, with and without a theme. Another test installs the package in a new SvelteKit app and checks the server output, hydration and updates.

Automated tests run in Chrome. Firefox, Safari and phones have not been tested systematically yet.

## Help out

Bug reports are welcome on [GitHub](https://github.com/thangdevalone/svelcharts/issues). To work on the code, see [the guide for contributors](https://github.com/thangdevalone/svelcharts/blob/main/CONTRIBUTING.md).
