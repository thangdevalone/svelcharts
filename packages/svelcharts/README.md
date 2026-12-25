<img src="https://raw.githubusercontent.com/thangdevalone/svelcharts/main/docs/images/logo.svg" alt="" width="64">

# svelcharts

**Charts for Svelte, with the API of Recharts.** Build a chart from components: axes, a grid, lines, bars. It renders on
the server and works with mouse, touch and keyboard.

[Documentation](https://svelcharts.modern-ui.org/docs/) · [Charts to copy](https://svelcharts.modern-ui.org/charts/) · [API](https://svelcharts.modern-ui.org/docs/api/) ·
[Coming from Recharts](https://svelcharts.modern-ui.org/docs/migrate/)

![Bars with a forecast, a dot map with routes, a donut, lines, a treemap and a heatmap, drawn by svelcharts](https://raw.githubusercontent.com/thangdevalone/svelcharts/main/docs/images/charts.png)

## Install

```bash
npm install svelcharts
```

There is nothing to configure and no stylesheet to import. With Svelte 5 (5.58.1 or later) import from `svelcharts`. With
Svelte 3 or 4 import from [`svelcharts/legacy`](https://svelcharts.modern-ui.org/docs/older-svelte/).

## Your first chart

```svelte
<script>
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', orders: 12 },
    { day: 'Tue', orders: 19 },
    { day: 'Wed', orders: 9 },
  ];
</script>

<ResponsiveContainer width="100%" height={300}>
  <BarChart {data} title="Orders per day">
    <XAxis dataKey="day" />
    <YAxis />
    <Tooltip />
    <Bar dataKey="orders" fill="#ff3e00" radius={[6, 6, 0, 0]} />
  </BarChart>
</ResponsiveContainer>
```

`dataKey` names the field to show. Leave a part out, and it is gone. For lines, use `LineChart` and `Line` instead.

## What you can build

|                                |                                                                                                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lines, bars, areas, points** | `LineChart`, `BarChart`, `AreaChart`, `ScatterChart`, and `ComposedChart` for mixtures                                                                        |
| **Round charts**               | `PieChart` (also donuts and gauges), `RadarChart`, `RadialBarChart`                                                                                           |
| **Diagrams**                   | `FunnelChart`, `Treemap`, `Sankey`, `SunburstChart`                                                                                                           |
| **Not in Recharts**            | `Candlestick`, `BoxPlot`, `Heatmap`, `CalendarHeatmap`, `ColorLegend`, and in `svelcharts/map`: `MapChart`, `MapDots`, `MapRegions`, `MapMarkers`, `MapLines` |
| **Parts**                      | Axes, grid, `Tooltip`, `Legend`, `Brush`, `ErrorBar`, `Label`, `LabelList`, `ReferenceLine`, `ReferenceArea`                                                  |
| **Looks**                      | `lightTheme`, `darkTheme`, `autoTheme`, `rounded`                                                                                                             |

## Make it yours

**Attributes.** Colours, widths and dashes are props. Corners are rounded with `radius`.

```svelte
<Bar dataKey="orders" fill="#ff3e00" radius={[6, 6, 0, 0]} />
<Line dataKey="visits" type="monotone" stroke="var(--brand)" strokeWidth={3} strokeLinecap="round" dot={false} />
```

**Themes.** One look for a whole chart, or with `ThemeProvider` for all of them. What you set on a part always wins.

```svelte
<BarChart {data} theme={{ ...darkTheme, ...rounded }}>
```

**Snippets.** Replace a part with your own markup: a tooltip, a dot, a bar, a label.

```svelte
<Tooltip>
  {#snippet content({ label, payload })}
    <div class="card">{label}: {payload[0]?.value}</div>
  {/snippet}
</Tooltip>
```

**Components.** Draw anything inside a chart, with its scales: see [your own parts](https://svelcharts.modern-ui.org/docs/hooks/).

## Why this one

- **Familiar.** Names, props and defaults are those of Recharts 3. More than 750 drawings are compared with Recharts on
  every change and agree to 0.01 pixels.
- **Server rendering.** With SvelteKit the finished chart is in the HTML, and it does not flicker when the page starts.
- **Fast.** 10,000 points appear in 26 ms, compared with 211 ms in Recharts, and the bundle of a typical line chart is
  less than half as large. [How this was measured](https://svelcharts.modern-ui.org/docs/performance/)
- **Accessible.** Arrow keys move from point to point, screen readers hear the values, reduced motion is respected.

## Status

This is an early release. Until version 1.0, an update may change how something works; the
[changelog](https://svelcharts.modern-ui.org/docs/changelog/) says so. Automated tests run in Chrome, Firefox and WebKit, the engine of Safari. Real
phones and screen readers have not been tested yet.

Bugs and ideas are welcome in the [issues](https://github.com/thangdevalone/svelcharts/issues).

## License

[MIT](LICENSE). Contains code ported from [Recharts](https://github.com/recharts/recharts), also MIT; see
`THIRD_PARTY_NOTICES.md` in this package. Not affiliated with or endorsed by the Recharts project.
