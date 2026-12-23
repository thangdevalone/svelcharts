---
'svelcharts': patch
---

A quarter less code in the browser: a line chart is 45 KB with gzip, one with axes, tooltip and legend 58 KB. Axes use scales of their own now, with the same results as those of d3-scale. Scales of d3-scale can still be passed; install the package for that.
