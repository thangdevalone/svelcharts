# svelcharts

## 0.1.0

### Minor Changes

- New charts: `BarChart`, `AreaChart`, `ScatterChart` and `ComposedChart`, with `Bar`, `BarStack`, `Area`, `Scatter` and `ZAxis`. New parts for all of them: `Label`, `LabelList`, `ReferenceLine`, `ReferenceArea`, `ReferenceDot`, `ErrorBar` and `Rectangle`. Axes take a `label` as their title.

## 0.0.2

### Patch Changes

- 97d6e36: A click right after a movement, which is what a tap on a phone looks like, reports the point under the pointer. It used to report the one before.
- 97d6e36: `scale={scaleTime()}` is accepted by TypeScript. The links in the README lead to the new website.

## 0.0.1

### Patch Changes

- First release: `LineChart` with `Line`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Legend` and `ResponsiveContainer`.
