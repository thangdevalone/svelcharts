---
'svelcharts': minor
---

A fifth less code in the browser: a line chart is 46 KB with gzip, one with axes, tooltip and legend 60 KB. The scales `linear`, `band`, `point`, `log`, `pow`, `sqrt` and `symlog` are now part of svelcharts, with the same results as those of d3-scale. **If you import from `d3-scale`, for example `scaleTime`, install it yourself:** it no longer comes along.
