---
'svelcharts': minor
---

Charts are 15% smaller: a line chart with axes, grid and tooltip is 50 KB with gzip instead of 59 KB, as fast as before. `d3-shape` and `es-toolkit` are no longer installed with svelcharts. Curves and symbols of d3 still work. If you import from `d3-shape` yourself, install it in your app.
