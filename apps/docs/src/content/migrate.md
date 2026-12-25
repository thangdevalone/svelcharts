---
title: Migrate from Recharts
search: Recharts for Svelte: how to migrate from React
description: Move charts from Recharts in React to Svelte. Components and props keep their names. This guide lists what is different, with code side by side.
group: Introduction
---

svelcharts follows Recharts 3.11.3. Components, props and defaults have the same names and meaning, so most charts need only the changes below. See the [roadmap](/docs/roadmap/) for what is not there yet.

## Elements and render functions become snippets

This applies to `content`, `dot`, `activeDot`, `shape`, `activeBar`, `label`, `tick` and `cursor`. A snippet receives the props that the function received.

```tsx
// Recharts
<Tooltip content={<MyTooltip currency="EUR" />} />
<Line dot={(props) => <Star {...props} />} />
```

```svelte
<!-- svelcharts -->
<Tooltip>
  {#snippet content(props)}<MyTooltip {...props} currency="EUR" />{/snippet}
</Tooltip>
<Line>
  {#snippet dot(props)}<Star {...props} />{/snippet}
</Line>
```

## Events are lowercase, and className is class

The arguments are the same, except that you get the DOM event instead of a React event.

```tsx
// Recharts
<LineChart className="sales" onClick={(state) => open(state.activeLabel)} />
```

```svelte
<!-- svelcharts -->
<LineChart class="sales" onclick={(state) => open(state.activeLabel)} />
```

## Label takes its text as a prop

```tsx
// Recharts
<XAxis>
  <Label position="bottom">Month</Label>
</XAxis>
```

```svelte
<!-- svelcharts -->
<XAxis><Label position="bottom" value="Month" /></XAxis>
```

## Hooks return an object

The value is in `current`, so that it can change without running the component again.

```tsx
// Recharts
const scale = useXAxisScale();
const x = scale?.('Mon');
```

```svelte
<!-- svelcharts -->
<script>
  const scale = useXAxisScale();
  const x = $derived(scale.current?.('Mon'));
</script>
```

## Colours of single shapes

`Cell` works as in Recharts, except that handlers belong on the series. A `fill` in the data does the same with less code, as in [this example](/docs/bars/#colours).

## Some scales have to be registered

`time` and other rare scales are left out of the bundle until you ask for them. See [other scales](/docs/axes/#other-scales).

## What behaves differently

- A line that appears later, through an `{#if}`, takes the place it has in the markup. Recharts puts it last.
- When the chart is resized, lines follow at once instead of animating.
- An unknown `animationEasing` falls back to `ease`. In Recharts the line stays invisible.
- `horizontal` and `vertical` of `CartesianGrid` accept attributes for the lines.
- The handles of a `Brush` snap to the data when you let go of them.
- A chart inside a `Brush` has stacks of its own. In Recharts they are added to those of the main chart.
- Moves of the pointer are always handled once per frame. `throttleDelay` and `throttledEvents` do not exist.
- `Treemap`, `Sankey` and `SunburstChart` can be used with the arrow keys as well.
- A `Treemap` appears with its tiles in their place, and round charts and funnels appear faster. `animationBegin` and `animationDuration` change that.
- The `shape` of an `Area` draws the filling only. The line above it is still drawn by the `Area`.
- `dataKey` of a `Sankey` reads the link itself, not the entry of the tooltip.
- `animateNewValues` of `Line` and `clockWise` of `LabelList` do not exist. In Recharts they change nothing that you can see.
- `useRechartsTheme` is called `useTheme`.
- `inactiveShape` of `Pie` does not exist. Recharts has deprecated it.
- The server renders the chart, not an empty box.
