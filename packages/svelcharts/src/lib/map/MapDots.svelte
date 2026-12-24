<!-- Not in Recharts. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { RegionDataProps } from './regionData.svelte.js';
  import type { MapRegionHandler, MapRegionShape } from './MapRegions.svelte';

  export interface MapDotsProps extends RegionDataProps {
    /**
     * Distance between two dots in pixels. By default as many as make a detailed map of this width,
     * and more when the reader zooms.
     */
    spacing?: number;
    /** Size of a dot as a share of that distance. */
    size?: number;
    /** `'grid'` puts them in columns, `'staggered'` moves every second row by half a dot. */
    pattern?: 'staggered' | 'grid';
    /** Square dots. */
    square?: boolean;
    /** Hairlines between countries. By default as soon as the reader zooms. */
    borders?: boolean;
    onclick?: MapRegionHandler;
    onmouseenter?: MapRegionHandler;
    onmouseleave?: MapRegionHandler;
  }
</script>

<script lang="ts">
  import { faint } from '../color/colorScale.js';
  import { MARKER } from '../state/documentOrder.js';
  import { MapState } from './mapContext.svelte.js';
  import { useMapItem } from './mapItem.svelte.js';
  import { RegionData } from './regionData.svelte.js';
  import { placeDotsOnBall } from './globe.js';
  import { placeDots, toCirclePath, toDotPath, toPath, type ProjectedRegion } from './shapes.js';

  let {
    spacing: ownSpacing,
    size = 0.64,
    pattern = 'staggered',
    square = false,
    borders,
    emptyFill = faint(20),
    onclick,
    onmouseenter,
    onmouseleave,
    ...data
  }: MapDotsProps = $props();

  const map = new MapState('MapDots');
  map.followDetails();
  const regions = new RegionData(map, () => data);
  /**
   * Around 200 dots across the world, but none that are too small to be seen, nor large ones on a wide map. Whoever
   * comes closer sees finer ones.
   */
  const spacing = $derived(
    Math.max(
      ownSpacing ??
        Math.min(Math.max(map.box.width / 200, 2.8), 6) / Math.min(1 + Math.max(map.scale - 1, 0) * 0.2, 1.6),
      2,
    ),
  );
  /** On a globe, the dots are placed once and then turned. The distance is in degrees there. */
  const step = $derived(
    ownSpacing === undefined
      ? Math.min(Math.max(Math.round((3.2 / Math.max(map.ball.radius, 1)) * 57.3 * 4) / 4, 1.25), 4)
      : Math.max(Math.round((ownSpacing / Math.max(map.ball.radius, 1)) * 57.3 * 4) / 4, 1),
  );
  const onBall = $derived(map.turn && placeDotsOnBall(map.geography, step));
  const distance = $derived(onBall ? (step / 57.3) * map.ball.radius : spacing);
  const projected = $derived.by((): ProjectedRegion[] => {
    if (!onBall) return map.getRegions();
    return map.geography.map((region) => ({ region, polygons: [], islands: [], center: [0, 0], isPoint: false }));
  });
  /** Without them, neighbours in the same colour have no shape. */
  const borderPath = $derived(
    (borders ?? map.scale > 1) && !onBall ? toPath(projected.flatMap(({ polygons }) => polygons)) : '',
  );
  /** Close up a dot is small, and an island of one dot would get lost. */
  const getIslands = (entries: ProjectedRegion[]) =>
    map.scale > 1 && !onBall
      ? toCirclePath(
          entries.flatMap(({ islands }) => islands),
          map.islandRadius,
        )
      : '';
  const emptyIslands = $derived(getIslands(projected.filter(({ region }) => !regions.values.has(region))));
  /** Dots near the edge of a globe are smaller and paler, which makes it round. */
  const EDGE = 0.45;
  const dots = $derived.by((): Map<ProjectedRegion, [number, number][]> => {
    if (!onBall || !map.turn) return placeDots(projected, map.box, spacing, pattern === 'staggered');
    const { turn } = map;
    return new Map(
      projected.map((entry) => {
        const front: [number, number][] = [];
        let [sumX, sumY] = [0, 0];
        for (const position of onBall.get(entry.region)!) {
          const vector = turn(position);
          if (vector[2] <= 0.04) continue;
          const place = map.onBall(vector);
          sumX += place[0];
          sumY += place[1];
          front.push(place);
          if (vector[2] < EDGE) edge.add(place);
        }
        if (front.length > 0) entry.center = [sumX / front.length, sumY / front.length];
        return [entry, front];
      }),
    );
  });
  const edge = new WeakSet<[number, number]>();
  /** The land without data is one path, and on a globe one more for its edge. */
  const land = $derived.by(() => {
    const all = projected.flatMap((entry) => (regions.values.has(entry.region) ? [] : dots.get(entry)!));
    if (!onBall) return { front: toDotPath(all), edge: '' };
    return {
      front: toDotPath(all.filter((dot) => !edge.has(dot))),
      edge: toDotPath(all.filter((dot) => edge.has(dot))),
    };
  });
  /** A country with data always has a dot, however small it is. */
  const drawn = $derived(
    projected.flatMap((entry) => {
      const known = regions.values.get(entry.region);
      if (!known) return [];
      const own = dots.get(entry)!;
      if (onBall && own.length === 0) return [];
      const d = toDotPath(own.length > 0 ? own : [entry.center]);
      return [
        {
          key: `region-${entry.region.id}`,
          region: entry.region,
          x: entry.center[0],
          y: entry.center[1],
          d,
          islands: getIslands([entry]),
          ...known,
        },
      ];
    }),
  );
  const item = useMapItem<MapRegionShape>({
    kind: 'mapDots',
    entries: () =>
      drawn.map(({ key, region, x, y, payload }) => ({ key, x, y, payload, rows: regions.rowsOf(region) })),
    handlers: () => ({ onclick, onmouseenter, onmouseleave }),
    view: layer,
  });
  const borderStroke = faint(26);
  const cap = $derived(square ? 'square' : 'round');
  const width = $derived(distance * size);
</script>

<g {...{ [MARKER]: item.id }}></g>

{#snippet layer()}
  <g class="recharts-layer svelcharts-map-dots" fill="none" stroke-linecap={cap} transform={map.transform}>
    {#if borderPath}
      <path
        class="svelcharts-map-borders"
        d={borderPath}
        stroke={borderStroke}
        stroke-width="0.7"
        pointer-events="none"
      />
    {/if}
    <path class="svelcharts-map-land" d={land.front} stroke={emptyFill} stroke-width={width} pointer-events="none" />
    {#if emptyIslands}
      <path class="svelcharts-map-islands" d={emptyIslands} fill={emptyFill} pointer-events="none" />
    {/if}
    {#if land.edge}
      <path d={land.edge} stroke={emptyFill} stroke-width={width * 0.75} opacity="0.6" pointer-events="none" />
    {/if}
    {#each drawn as { key, region, d, islands, x, y, fill, value, payload } (region)}
      <g {...item.listen(key, { id: region.id, name: regions.nameOf(region), value, payload, d, x, y, fill })}>
        {#if islands}<path class="svelcharts-map-islands" d={islands} {fill} />{/if}
        <!-- The pointer does not leave the country between two dots. -->
        <path {d} stroke="transparent" stroke-width={distance * 1.3} stroke-linecap="round" pointer-events="stroke" />
        <path
          class="svelcharts-map-country"
          {d}
          stroke={fill}
          stroke-width={item.isActive(key) ? Math.min(width * 1.25, distance) : width}
          pointer-events="none"
          style="transition:stroke .3s,stroke-width .2s"
        />
      </g>
    {/each}
  </g>
{/snippet}
