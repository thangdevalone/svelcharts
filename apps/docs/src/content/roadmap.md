---
title: Roadmap
description: What works today and what comes next.
group: Help
---

svelcharts is young. Until version 1.0, a release may change how something works; the [changelog](/docs/changelog/) says so.

|                                                          | Status  |
| -------------------------------------------------------- | ------- |
| `LineChart` with axes, grid, tooltip, legend             | Ready   |
| `BarChart`, `AreaChart`, `ScatterChart`, `ComposedChart` | Next    |
| Labels, reference lines and areas, error bars            | Next    |
| Brush, synchronised charts, touch gestures, hooks        | Planned |
| `PieChart`, `RadarChart`, `RadialBarChart`               | Planned |
| Themes                                                   | Planned |
| `FunnelChart`, `Treemap`, `Sankey`, `SunburstChart`      | Planned |

## How it is tested

The same chart is drawn by Recharts and by svelcharts in a browser, and the shapes have to agree to 0.01 pixels. This runs on every change, for 46 line charts so far. Another test installs the package in a new SvelteKit app and checks the server output, hydration and updates.

Automated tests run in Chrome. Firefox, Safari and phones have not been tested systematically yet.

## Help out

Bug reports are welcome on [GitHub](https://github.com/thangdevalone/svelcharts/issues). To work on the code, see [development](https://github.com/thangdevalone/svelcharts#development).
