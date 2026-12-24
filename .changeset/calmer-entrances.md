---
'svelcharts': minor
---

A `Treemap` appears in 0.6 seconds with its tiles in their place. They used to slide over each other from the left for 1.5 seconds, as in Recharts. A `Heatmap` appears as a soft wave.

`Pie`, `Radar`, `RadialBar` and `Funnel` appear in 0.8 seconds and at once. A `Pie` or `Funnel` used to stay empty for 0.4 seconds first and then take 1.5. Set `animationBegin` and `animationDuration` to go back.
