<!-- Not in Recharts. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { DataKey } from '../core/util/types.js';

  export interface MapMarkerShape {
    x: number;
    y: number;
    r: number;
    fill: string;
    name: string;
    value: number | undefined;
    payload: unknown;
    index: number;
    isActive: boolean;
  }
  export type MapMarkerHandler = (marker: MapMarkerShape, event: MouseEvent) => void;
  export interface MapMarkersProps {
    /** One object for each place. */
    data?: ReadonlyArray<unknown>;
    /** Longitude in degrees: positive in the east. */
    lonKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Latitude in degrees: positive in the north. */
    latKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Which value gives the size. Without it, all markers are the same. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    nameKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Radius in pixels, or the smallest and the largest one. The area grows with the value. */
    radius?: number | readonly [number, number];
    fill?: string;
    fillOpacity?: number;
    stroke?: string;
    strokeWidth?: number;
    /** A ring that spreads from every marker, unless the user prefers reduced motion. */
    pulse?: boolean;
    /**
     * Writes the names next to the markers. A name goes where it covers nothing. Where there is no room, the ones of
     * small markers are left out until the reader zooms in.
     */
    label?: boolean;
    /** Formats the value in the tooltip. */
    formatter?: (value: number) => string;
    /** Draws a marker. */
    marker?: Snippet<[MapMarkerShape]>;
    /** `'auto'`: animate unless the user prefers reduced motion. */
    isAnimationActive?: boolean | 'auto';
    animationBegin?: number;
    animationDuration?: number;
    onclick?: MapMarkerHandler;
    onmouseenter?: MapMarkerHandler;
    onmouseleave?: MapMarkerHandler;
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { appear } from '../animation/appear.js';
  import Text from '../component/Text.svelte';
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import { MARKER } from '../state/documentOrder.js';
  import { getStringSize } from '../core/util/DOMUtils.js';
  import { createTextEstimator } from '../core/util/textMeasurer.js';
  import { placeLabels } from './labels.js';
  import { getIndexedLooks, getPageBackground } from '../theme/looks.js';
  import { MapState } from './mapContext.svelte.js';
  import { useMapItem } from './mapItem.svelte.js';

  let {
    data = [],
    lonKey = 'lon',
    latKey = 'lat',
    dataKey,
    nameKey = 'name',
    radius = dataKey === undefined ? 5 : [4, 20],
    fill: ownFill,
    fillOpacity = dataKey === undefined ? 1 : 0.7,
    stroke: ownStroke,
    strokeWidth = 1,
    pulse = false,
    label = false,
    formatter,
    marker: shape,
    isAnimationActive = 'auto',
    animationBegin = 0,
    animationDuration = 700,
    onclick,
    onmouseenter,
    onmouseleave,
  }: MapMarkersProps = $props();

  const map = new MapState('MapMarkers');
  const read = (entry: unknown, key: DataKey<unknown>) => {
    const value: unknown = getValueByDataKey(entry, key as never);
    return value == null || value === '' ? NaN : Number(value);
  };
  const markers = $derived.by(() => {
    const values = data.map((entry) => (dataKey === undefined ? NaN : read(entry, dataKey)));
    const largest = values.reduce((most, value) => (value > most && value !== Infinity ? value : most), 0);
    const [small, large] = typeof radius === 'number' ? [radius, radius] : radius;
    const sizeOf = (value: number) =>
      Number.isFinite(value) && largest > 0
        ? Math.sqrt(small ** 2 + (large ** 2 - small ** 2) * Math.max(value / largest, 0))
        : small;
    return (
      data
        .flatMap((payload, index) => {
          const position = [read(payload, lonKey), read(payload, latKey)] as const;
          const place = position.every(Number.isFinite) ? map.place(position) : undefined;
          if (!place) return [];
          const value = Number.isFinite(values[index]) ? values[index] : undefined;
          const name: unknown = getValueByDataKey(payload, nameKey as never);
          const own = (payload as { fill?: unknown }).fill;
          return [
            {
              key: `marker-${index}`,
              index,
              x: place[0],
              y: place[1],
              r: sizeOf(values[index]!),
              name: name == null ? '' : String(name as string),
              value,
              payload,
              fill: typeof own === 'string' ? own : fill,
            },
          ];
        })
        // Small markers are on top of large ones, where the pointer can reach them.
        .sort((a, b) => b.r - a.r)
    );
  });
  const item = useMapItem<MapMarkerShape>({
    kind: 'mapMarkers',
    zIndex: 'scatter',
    entries: () =>
      markers.map(({ key, x, y, name, value, payload, fill }) => ({
        key,
        x,
        y,
        payload,
        rows: [
          value === undefined
            ? { name: '', value: name, color: fill }
            : { name, value: formatter ? formatter(value) : value, color: fill },
        ],
      })),
    handlers: () => ({ onclick, onmouseenter, onmouseleave }),
    view: layer,
  });
  const fill: string = $derived(
    ownFill ?? (getIndexedLooks(item.chart.theme, {})?.(0).look.fill as string | undefined) ?? '#2373e6',
  );
  const stroke = $derived(ownStroke ?? getPageBackground(item.chart.theme) ?? '#fff');
  /** Keeps names readable on top of lines. Only a theme knows what is behind them. */
  const hasHalo = $derived(getPageBackground(item.chart.theme) !== undefined);

  map.addCircles(() => markers);
  const fontSize = $derived((item.chart.theme?.typography?.fontSize as number | string | undefined) ?? 11);
  // On the server, and in the first render that has to match it, text cannot be measured.
  const estimator = createTextEstimator(11);
  const measure = (text: string) =>
    item.chart.live
      ? getStringSize(text, { ...item.chart.font, fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize })
      : estimator.size(text);
  const labels = $derived.by(() => {
    if (!label) return [];
    const named = markers.filter(({ name }) => name !== '');
    const places = placeLabels(
      named.map(({ x, y, r, name }) => ({ x, y, r, ...measure(name) })),
      map.circles,
      map.box,
      // While the map moves, these are still where they were drawn. That is good enough.
      map.transform ? [] : map.grounds,
    );
    return named.flatMap(({ key, name }, i) => (places[i] ? [{ key, name, ...places[i] }] : []));
  });

  function enter(element: SVGGElement) {
    if (item.chart.isHydrating) return;
    return appear(element, {
      isActive: isAnimationActive,
      begin: animationBegin,
      duration: animationDuration,
      delayOf: (i) => i / Math.max(markers.length, 1),
      size: 0.4,
    });
  }
  /** The browser animates the ring by itself, and only while it can be seen. */
  function spread(element: SVGCircleElement) {
    if (prefersReducedMotion.current) return;
    const animation = element.animate(
      [
        { transform: 'scale(1)', opacity: 0.5 },
        { transform: 'scale(3)', opacity: 0 },
      ],
      { duration: 2200, iterations: Infinity, easing: 'ease-out' },
    );
    const observer = new IntersectionObserver(([entry]) =>
      entry!.isIntersecting ? animation.play() : animation.pause(),
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      animation.cancel();
    };
  }
</script>

<g {...{ [MARKER]: item.id }}></g>

{#snippet layer()}
  <g class="recharts-layer svelcharts-map-markers" {@attach (element: SVGGElement) => untrack(() => enter(element))}>
    {#each markers as { key, ...marker } (key)}
      {const isActive = $derived(item.isActive(key))}
      <g style="transform-box:fill-box;transform-origin:center" {...item.listen(key, { ...marker, isActive })}>
        {#if shape}
          {@render shape({ ...marker, isActive })}
        {:else}
          {#if pulse}
            <circle
              {@attach spread}
              cx={marker.x}
              cy={marker.y}
              r={marker.r}
              fill={marker.fill}
              opacity="0"
              pointer-events="none"
              style="transform-box:fill-box;transform-origin:center"
            />
          {/if}
          <circle
            class="svelcharts-map-marker"
            cx={marker.x}
            cy={marker.y}
            r={marker.r}
            fill={marker.fill}
            fill-opacity={isActive ? Math.min(fillOpacity + 0.25, 1) : fillOpacity}
            {stroke}
            stroke-width={strokeWidth}
            style="transition:fill-opacity .2s"
          />
        {/if}
      </g>
    {/each}
  </g>
  {#if label}
    <g class="svelcharts-map-labels" pointer-events="none">
      {#each labels as { key, x, y, textAnchor, isCovered, name } (key)}
        <Text
          {x}
          {y}
          {textAnchor}
          verticalAnchor="middle"
          {fontSize}
          fill="currentColor"
          halo={hasHalo && { strokeWidth: 2.5, strokeOpacity: isCovered ? 0.95 : 0.7 }}
          value={name}
        />
      {/each}
    </g>
  {/if}
{/snippet}
