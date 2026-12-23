---
title: Large data
description: Keep charts with thousands of points fast.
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

Production builds in Chrome 159 on a desktop computer, the same chart in both libraries:

|                                                           | svelcharts | Recharts 3.11.3 |
| --------------------------------------------------------- | ---------- | --------------- |
| Show 1,000 points                                         | 20 ms      | 49 ms           |
| Show 10,000 points                                        | 47 ms      | 502 ms          |
| Follow the pointer over 10,000 points, per frame          | 2.0 ms     | 3.9 ms          |
| Animate 10,000 points, per frame                          | 5.2 ms     | 11.9 ms         |
| Size of a typical line chart, gzip, without the framework | 61.5 KB    | 117.7 KB        |

Your numbers will differ. The [benchmark](https://github.com/thangdevalone/svelcharts/tree/main/packages/parity/bench) is in the repository.
