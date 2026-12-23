<!-- Not in Recharts. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { DataKey } from '../core/util/types.js';

  export interface MapLineShape {
    d: string;
    stroke: string;
    name: string;
    payload: unknown;
    index: number;
  }
  export type MapLineHandler = (line: MapLineShape, event: MouseEvent) => void;
  export interface MapLinesProps {
    /** One object for each line. */
    data?: ReadonlyArray<unknown>;
    /** Where a line starts: `[longitude, latitude]`. */
    fromKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    toKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Text of the tooltip. Lines without a name have none. */
    nameKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** How far the lines bend. 0 is straight. */
    curvature?: number;
    stroke?: string;
    strokeWidth?: number;
    strokeOpacity?: number;
    /** `'auto'`: animate unless the user prefers reduced motion. */
    isAnimationActive?: boolean | 'auto';
    animationBegin?: number;
    animationDuration?: number;
    onclick?: MapLineHandler;
    onmouseenter?: MapLineHandler;
    onmouseleave?: MapLineHandler;
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { MARKER } from '../state/documentOrder.js';
  import { getIndexedLooks } from '../theme/looks.js';
  import type { Position } from './geography.js';
  import { MapState } from './mapContext.svelte.js';
  import { useMapItem } from './mapItem.svelte.js';
  import { getArc } from './shapes.js';

  let {
    data = [],
    fromKey = 'from',
    toKey = 'to',
    nameKey = 'name',
    curvature = 0.25,
    stroke: ownStroke,
    strokeWidth = 1.5,
    strokeOpacity = 0.8,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 900,
    onclick,
    onmouseenter,
    onmouseleave,
  }: MapLinesProps = $props();

  const map = new MapState('MapLines');
  const readPosition = (entry: unknown, key: DataKey<unknown>): Position | undefined => {
    const value: unknown = getValueByDataKey(entry, key as never);
    return Array.isArray(value) && value.length >= 2 && value.slice(0, 2).every(Number.isFinite)
      ? (value as unknown as Position)
      : undefined;
  };
  const lines = $derived(
    data.flatMap((payload, index) => {
      const from = readPosition(payload, fromKey);
      const to = readPosition(payload, toKey);
      const start = from && map.place(from);
      const end = to && map.place(to);
      if (!start || !end) return [];
      const { path, middle } = getArc(start, end, curvature);
      const name: unknown = getValueByDataKey(payload, nameKey as never);
      const own = (payload as { stroke?: unknown }).stroke;
      return [
        {
          key: `line-${index}`,
          index,
          d: path,
          middle,
          name: name == null ? '' : String(name as string),
          payload,
          stroke: typeof own === 'string' ? own : stroke,
        },
      ];
    }),
  );
  const item = useMapItem<MapLineShape>({
    kind: 'mapLines',
    zIndex: 'line',
    entries: () =>
      lines
        .filter(({ name }) => name !== '')
        .map(({ key, middle, name, payload, stroke }) => ({
          key,
          x: middle[0],
          y: middle[1],
          payload,
          rows: [{ name: '', value: name, color: stroke }],
        })),
    handlers: () => ({ onclick, onmouseenter, onmouseleave }),
    view: layer,
  });
  const stroke: string = $derived(
    ownStroke ?? (getIndexedLooks(item.chart.theme, {})?.(0).look.fill as string | undefined) ?? '#2373e6',
  );

  /** Every line grows from its start. The browser does that by itself. */
  function draw(element: SVGPathElement, index: number) {
    const isOn = isAnimationActive === 'auto' ? !prefersReducedMotion.current : isAnimationActive;
    if (item.chart.isHydrating || !isOn || animationDuration <= 0) return;
    const animation = element.animate(
      [
        { strokeDasharray: '1 1', strokeDashoffset: 1 },
        { strokeDasharray: '1 1', strokeDashoffset: 0 },
      ],
      {
        duration: animationDuration,
        delay: animationBegin + (index / Math.max(lines.length, 1)) * animationDuration * 0.5,
        easing: 'ease-in-out',
        fill: 'backwards',
      },
    );
    return () => animation.cancel();
  }
</script>

<g {...{ [MARKER]: item.id }}></g>

{#snippet layer()}
  <g class="recharts-layer svelcharts-map-lines" fill="none">
    {#each lines as { key, d, index, name, payload, stroke } (key)}
      <g {...item.listen(key, { d, stroke, name, payload, index })}>
        <!-- A thin line is hard to hit. -->
        <path {d} stroke="transparent" stroke-width={strokeWidth + 8} pointer-events="stroke" />
        <path
          {@attach (element: SVGPathElement) => untrack(() => draw(element, index))}
          class="svelcharts-map-line"
          {d}
          {stroke}
          stroke-width={strokeWidth}
          stroke-opacity={item.isActive(key) ? 1 : strokeOpacity}
          stroke-linecap="round"
          pathLength="1"
          pointer-events="none"
          style="transition:stroke-opacity .2s"
        />
      </g>
    {/each}
  </g>
{/snippet}
