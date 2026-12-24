<!-- Not in Recharts. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Snippet } from 'svelte';
  import type { RegionDataProps } from './regionData.svelte.js';

  /** A region as handlers and snippets receive it. */
  export interface MapRegionShape {
    id: string;
    name: string;
    value: number | undefined;
    payload: unknown;
    /** Outline for a `<path>`. Empty for a country that is only a point on this map. */
    d: string;
    /** A place inside of the region. */
    x: number;
    y: number;
    fill: string;
  }
  export type MapRegionHandler = (region: MapRegionShape, event: MouseEvent) => void;
  export interface MapRegionsProps extends RegionDataProps {
    /** Colour of the borders. */
    stroke?: string;
    strokeWidth?: number;
    /** Radius of countries that are too small for an outline. */
    pointRadius?: number;
    /** Draws a region. */
    region?: Snippet<[MapRegionShape]>;
    onclick?: MapRegionHandler;
    onmouseenter?: MapRegionHandler;
    onmouseleave?: MapRegionHandler;
  }
</script>

<script lang="ts">
  import { faint } from '../color/colorScale.js';
  import { MARKER } from '../state/documentOrder.js';
  import { getPageBackground } from '../theme/looks.js';
  import { toGround } from './labels.js';
  import { MapState } from './mapContext.svelte.js';
  import { useMapItem } from './mapItem.svelte.js';
  import { RegionData } from './regionData.svelte.js';
  import { toCirclePath, toPath } from './shapes.js';

  let {
    stroke,
    strokeWidth = 0.6,
    pointRadius = 1.8,
    region: shape,
    emptyFill = faint(10),
    onclick,
    onmouseenter,
    onmouseleave,
    ...data
  }: MapRegionsProps = $props();

  const map = new MapState('MapRegions');
  map.followDetails();
  const regions = new RegionData(map, () => data);
  /** Islands grow with the map, and are never so small that they get lost. */
  const islandRadius = $derived(Math.max(pointRadius * 0.8, Math.min(Math.max(map.density * 0.2, 1.7), 4.5)));
  const drawn = $derived(
    map.getRegions().map(({ region, polygons, islands, center, isPoint }) => ({
      // Not by their number: a globe that turns shows others all the time.
      key: `region-${region.id}`,
      region,
      x: center[0],
      y: center[1],
      land: toPath(polygons),
      islands: toCirclePath(islands, islandRadius),
      isPoint,
      polygons,
    })),
  );
  map.addGrounds(() =>
    drawn.flatMap(({ region, polygons }) => (regions.values.has(region) ? polygons.map(toGround) : [])),
  );
  // Small countries come last, so that nothing covers them.
  const sorted = $derived([...drawn.filter(({ isPoint }) => !isPoint), ...drawn.filter(({ isPoint }) => isPoint)]);
  const item = useMapItem<MapRegionShape>({
    kind: 'mapRegions',
    entries: () =>
      drawn.flatMap(({ key, region, x, y }) => {
        const known = regions.values.get(region);
        return known ? [{ key, x, y, payload: known.payload, rows: regions.rowsOf(region) }] : [];
      }),
    handlers: () => ({ onclick, onmouseenter, onmouseleave }),
    view: shapes,
  });
  const border = $derived(stroke ?? getPageBackground(item.chart.theme) ?? '#fff');
  const toShape = ({ region, land, islands, x, y }: (typeof drawn)[number]): MapRegionShape => {
    const { value, fill, payload } = regions.values.get(region) ?? {
      value: undefined,
      fill: emptyFill,
      payload: undefined,
    };
    return { id: region.id, name: regions.nameOf(region), value, payload, d: land + islands, x, y, fill };
  };
  const clipId = $derived(`${item.id}-clip`);
</script>

<g {...{ [MARKER]: item.id }}></g>

{#snippet shapes()}
  <defs>
    <clipPath id={clipId}>
      <rect x={map.box.x} y={map.box.y} width={map.box.width} height={map.box.height} />
    </clipPath>
  </defs>
  <g class="recharts-layer svelcharts-map-regions" clip-path="url(#{clipId})">
    <g transform={map.transform}>
      {#each sorted as entry (entry.region)}
        {const place = $derived(toShape(entry))}
        {const isActive = $derived(item.isActive(entry.key))}
        <g {...item.listen(entry.key, place)}>
          {#if shape}
            {@render shape(place)}
          {:else if entry.isPoint}
            <circle
              cx={entry.x}
              cy={entry.y}
              r={pointRadius}
              fill={place.fill}
              stroke={isActive ? 'currentColor' : undefined}
              style="transition:fill .3s"
            />
          {:else}
            {const style = $derived(`transition:fill .3s,filter .2s${isActive ? ';filter:brightness(0.9)' : ''}`)}
            {#if entry.land}
              <path
                class="svelcharts-map-region"
                d={entry.land}
                fill={place.fill}
                stroke={border}
                stroke-width={strokeWidth}
                stroke-linejoin="round"
                {style}
              />
            {/if}
            {#if entry.islands}
              <!-- Without a border, which would take away most of them. -->
              <path class="svelcharts-map-islands" d={entry.islands} fill={place.fill} {style} />
            {/if}
          {/if}
        </g>
      {/each}
    </g>
  </g>
{/snippet}
