<!-- Shows what the hooks return, as text. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import {
    useActiveTooltipCoordinate,
    useActiveTooltipDataPoints,
    useActiveTooltipLabel,
    useCartesianScale,
    useChartWidth,
    useIsTooltipActive,
    useOffset,
    usePlotArea,
    useXAxisDomain,
    useXAxisInverseScale,
    useXAxisScale,
    useXAxisTicks,
    useYAxisDomain,
    useYAxisInverseDataSnapScale,
    useYAxisInverseScale,
    useYAxisInverseTickSnapScale,
    useYAxisScale,
    ZIndexLayer,
  } from 'svelcharts-src/index.js';

  const readings = {
    width: useChartWidth(),
    offset: useOffset(),
    plotArea: usePlotArea(),
    xDomain: useXAxisDomain(),
    yDomain: useYAxisDomain(),
    isActive: useIsTooltipActive(),
    label: useActiveTooltipLabel(),
    coordinate: useActiveTooltipCoordinate(),
    points: useActiveTooltipDataPoints(),
    place: useCartesianScale({ x: 'B', y: 300 }),
  };
  const [x, y] = [useXAxisScale(), useYAxisScale()];
  const [toX, toY] = [useXAxisInverseScale(), useYAxisInverseScale()];
  const [toYData, toYTick] = [useYAxisInverseDataSnapScale(), useYAxisInverseTickSnapScale()];
  const ticks = useXAxisTicks();

  const result = $derived({
    ...Object.fromEntries(Object.entries(readings).map(([name, reading]) => [name, reading.current])),
    x: x.current?.('B'),
    y: y.current?.(300),
    toX: toX.current?.(x.current?.('B') ?? 0),
    toY: toY.current?.(y.current?.(300) ?? 0),
    toYData: toYData.current?.((y.current?.(300) ?? 0) + 3),
    toYTick: toYTick.current?.((y.current?.(300) ?? 0) + 3),
    ticks: ticks.current.map((tick) => tick.value),
  });
</script>

<ZIndexLayer zIndex={950}><text class="probe">{JSON.stringify(result)}</text></ZIndexLayer>
