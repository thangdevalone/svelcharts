# svelcharts

Charts for Svelte 5 with the API of Recharts. SVG, rendered on the server, with keyboard control built in.

[Website and examples](https://svelcharts.vercel.app/) ·
[API](https://svelcharts.vercel.app/docs/api/) ·
[Migrate from Recharts](https://svelcharts.vercel.app/docs/migrate/) ·
[Changelog](https://svelcharts.vercel.app/docs/changelog/)

```bash
npm install svelcharts
```

```svelte
<script>
  import { Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', orders: 12 },
    { day: 'Tue', orders: 19 },
    { day: 'Wed', orders: 9 },
  ];
</script>

<LineChart {data} width={560} height={260}>
  <XAxis dataKey="day" />
  <YAxis />
  <Tooltip />
  <Line dataKey="orders" stroke="#1f63d0" />
</LineChart>
```

**Early release.** Line, bar, area, scatter and composed charts are ready. Pie, radar and others follow; see the [repository](https://github.com/thangdevalone/svelcharts).

svelcharts is not affiliated with or endorsed by the Recharts project. It ports code from Recharts under the MIT
license; see `THIRD_PARTY_NOTICES.md`.
