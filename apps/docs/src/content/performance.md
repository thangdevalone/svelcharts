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

|                                       | svelcharts | Recharts 3.11.3 | Faster |
| ------------------------------------- | ---------- | --------------- | ------ |
| Line, 1,000 points                    | 8.9 ms     | 22.4 ms         | 2.5 ×  |
| Line with dots, 1,000 points          | 25.4 ms    | 35.6 ms         | 1.4 ×  |
| Line, 10,000 points                   | 26.4 ms    | 211.2 ms        | 8 ×    |
| Bars, 500                             | 15.9 ms    | 32.2 ms         | 2 ×    |
| 3 stacked areas, 1,000 points each    | 13.1 ms    | 26.3 ms         | 2 ×    |
| Scatter, 1,000 points                 | 36 ms      | 59.1 ms         | 1.6 ×  |
| Pie, 60 slices                        | 5.4 ms     | 6.7 ms          | 1.2 ×  |
| New data for a line, 1,000 points     | 7.6 ms     | 17 ms           | 2.2 ×  |
| New data for 200 bars                 | 6.5 ms     | 16.5 ms         | 2.5 ×  |
| Pointer over 1,000 points, per frame  | 1 ms       | 1.7 ms          | 1.7 ×  |
| Pointer over 10,000 points, per frame | 1.2 ms     | 2.4 ms          | 2 ×    |
| Entrance of 10,000 points, per frame  | 3.1 ms     | 7.7 ms          | 2.5 ×  |

The first rows are the time until a chart is drawn. A screen with 60 Hz has 16.7 ms for a frame.

| Size with gzip, without the framework                      | svelcharts | Recharts 3.11.3 |
| ---------------------------------------------------------- | ---------- | --------------- |
| `LineChart` with a `Line`                                  | 40.6 KB    | 95.2 KB         |
| With axes, grid, tooltip, legend and `ResponsiveContainer` | 53.5 KB    | 117.7 KB        |

## Compared with other libraries for Svelte

The same line chart with axes, grid and tooltip, written as each library teaches it, with Svelte 5.63.0 and without animation. Four tools that others made measure it:

|                                       | svelcharts    | TanStack Charts 1.6.1 | LayerChart 2.17.1 | Unovis 1.9.0    | Chart.js 4.6.4 | SveltePlot 0.14.2 |
| ------------------------------------- | ------------- | --------------------- | ----------------- | --------------- | -------------- | ----------------- |
| 10,000 points until they can be seen  | 34.3 to 42 ms | 39.9 to 47 ms         | 43.9 to 51.8 ms   | 52.2 to 57.4 ms | 60 to 70.4 ms  | 187.7 to 208.6 ms |
| Drawing 10,000 points                 | 37.4 ms       | 41.1 ms               | 46.3 ms           | 30.7 ms         | 61.6 ms        | 192.3 ms          |
| Drawing 1,000 points                  | 28.6 ms       | 18.2 ms               | 38.7 ms           | 24.6 ms         | 28.1 ms        | 58.6 ms           |
| New data, 1,000 points                | 9.3 ms        | 9.7 ms                | 12.7 ms           | 10.6 ms         | 9.7 ms         | 18.9 ms           |
| Pointer over 10,000 points, per frame | 3.8 ms        | 5.9 ms                | 6.1 ms            | 4.3 ms          | 1.8 ms         | 3.5 ms            |
| Download with gzip, without Svelte    | 50 KB         | 36 KB                 | 168 KB            | 51.5 KB         | 56.9 KB        | 77.1 KB           |
| Score of a page with 10,000 points    | 100           | 100                   | 100               | 100             | 100            | 92                |

- [Tachometer](https://github.com/google/tachometer) opens each page 50 times, in turns. The first row is the interval in which the true average is in 95 of 100 cases.
- [Playwright](https://playwright.dev) reads from Chrome how long the main thread is busy. Every run is a new page, so the code is not warm yet, unlike in the comparison with Recharts above.
- [size-limit](https://github.com/ai/size-limit) weighs the bundle.
- [Lighthouse](https://developer.chrome.com/docs/lighthouse) imitates a phone on a slow network. More is better, up to 100.

svelcharts shows many points first, with TanStack Charts close behind. TanStack Charts is smaller and draws small charts faster, and Unovis keeps the computer busy for a shorter time. Chart.js draws on a canvas, which has no elements for screen readers or CSS. The [code](https://github.com/thangdevalone/svelcharts/tree/main/benchmarks) is in the repository.

## What Recharts does not have

|                                     | svelcharts |
| ----------------------------------- | ---------- |
| Dot map of the world                | 8.2 ms     |
| Map of all countries                | 11.7 ms    |
| Globe                               | 4.9 ms     |
| Globe that turns, per frame         | 2.4 ms     |
| Map with 12 comets, per frame       | 1.1 ms     |
| Heatmap, 1,000 fields               | 39.8 ms    |
| On a server: line with 1,000 points | 2 ms       |
| On a server: dot map                | 5.1 ms     |

Your numbers will differ. To run the benchmark, clone the repository, install and build it, and start it with `pnpm --filter @svelcharts/parity run bench 1`, where 4 instead of 1 stands for a computer that is four times slower.
