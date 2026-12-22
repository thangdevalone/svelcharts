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

|                                                      | svelcharts | Recharts 3.11.3 |
| ---------------------------------------------------- | ---------- | --------------- |
| Show 1,000 points                                    | 17 ms      | 45 ms           |
| Show 10,000 points                                   | 46 ms      | 491 ms          |
| Follow the pointer, per move                         | 2.4 ms     | 4.2 ms          |
| Animate, per frame                                   | 4.5 ms     | 7.5 ms          |
| Size of a typical chart, gzip, without the framework | 66.5 KB    | 117.7 KB        |

Your numbers will differ. The [benchmark](https://github.com/thangdevalone/svelcharts/tree/main/packages/parity/bench) is in the repository.
