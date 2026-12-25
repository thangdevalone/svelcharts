---
title: Large data
search: Fast charts in Svelte: large data and benchmarks
description: Keep charts with thousands of points fast in Svelte, and see how svelcharts compares with Recharts in drawing time and download size.
group: Guides
---

[example ManyPoints]

## What helps most

1. **Leave out the dots.** `dot={false}` turns thousands of elements into one path.
2. **Keep the data in `$state.raw`.** Plain `$state` wraps every entry in a proxy, which costs time and memory.
3. **Switch off the animation** if the data changes several times a second.

```ts
let data = $state.raw(await loadPoints());

// Replace the array instead of changing it in place.
data = [...data, newPoint];
```

A chart is a few hundred pixels wide, so beyond some thousand points, more of them add nothing to see. Averaging them on the server saves the most.

## Compared with Recharts

The same chart in both libraries, with production builds by Vite, in Chrome 159 on a desktop computer. The [benchmark](https://github.com/thangdevalone/svelcharts/tree/main/packages/parity/bench) is our own. It controls the browser with [Playwright](https://playwright.dev) and reads from the [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/tot/Performance/) how long the main thread was busy (`TaskDuration`). Every number is the median of 3 to 9 runs, each with new data. Less is better:

|                                       | svelcharts | Recharts 3.11.3 | Faster   |
| ------------------------------------- | ---------- | --------------- | -------- |
| Line, 1,000 points                    | 13.2 ms    | 24.2 ms         | 1.8 ×    |
| Line with dots, 1,000 points          | 30.4 ms    | 38.8 ms         | 1.3 ×    |
| Line, 10,000 points                   | 27.7 ms    | 207.5 ms        | 7.5 ×    |
| Bars, 500                             | 21.5 ms    | 36.2 ms         | 1.7 ×    |
| 3 stacked areas, 1,000 points each    | 17.1 ms    | 30.1 ms         | 1.8 ×    |
| Scatter, 1,000 points                 | 38.3 ms    | 61.2 ms         | 1.6 ×    |
| Pie, 60 slices                        | 9.8 ms     | 9.7 ms          | the same |
| New data for a line, 1,000 points     | 11.3 ms    | 18.2 ms         | 1.6 ×    |
| New data for 200 bars                 | 9 ms       | 20.5 ms         | 2.3 ×    |
| Pointer over 1,000 points, per frame  | 1.5 ms     | 2.8 ms          | 1.9 ×    |
| Pointer over 10,000 points, per frame | 1.8 ms     | 3.5 ms          | 1.9 ×    |
| Entrance of 10,000 points, per frame  | 3.5 ms     | 7.6 ms          | 2.2 ×    |

The first rows are the time until a chart is drawn. A screen with 60 Hz has 16.7 ms for a frame.

| Size with gzip, without the framework                      | svelcharts | Recharts 3.11.3 |
| ---------------------------------------------------------- | ---------- | --------------- |
| `LineChart` with a `Line`                                  | 47.0 KB    | 95.2 KB         |
| With axes, grid, tooltip, legend and `ResponsiveContainer` | 62.3 KB    | 117.7 KB        |

## What Recharts does not have

|                                     | svelcharts |
| ----------------------------------- | ---------- |
| Dot map of the world                | 14.9 ms    |
| Map of all countries                | 11.1 ms    |
| Globe                               | 7.1 ms     |
| Globe that turns, per frame         | 3.5 ms     |
| Map with 12 comets, per frame       | 1.8 ms     |
| Heatmap, 1,000 fields               | 43.3 ms    |
| On a server: line with 1,000 points | 1.6 ms     |
| On a server: dot map                | 6.9 ms     |

Your numbers will differ. To run the benchmark, clone the repository, install and build it, and start it with `pnpm --filter @svelcharts/parity run bench 1`, where 4 instead of 1 stands for a computer that is four times slower.
