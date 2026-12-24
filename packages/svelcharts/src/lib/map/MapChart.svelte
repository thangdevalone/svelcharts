<!-- Not in Recharts. -->
<script lang="ts" module>
  import type { DiagramProps } from '../chart/chartProps.js';
  import type { GeoJson, Geography } from './geography.js';
  import type { AreaName, Bounds, ProjectionName, RawProjection } from './projection.js';

  export interface MapChartProps extends Omit<DiagramProps, 'fill'> {
    /** Regions of your own as GeoJSON, for example the provinces of a country. By default all countries. */
    geography?: GeoJson | Geography;
    /** `'naturalEarth'` looks balanced. `'equalEarth'` shows every country in its true size, for values by country. */
    projection?: ProjectionName | RawProjection;
    /** The part to show: a name, or `[west, south, east, north]` in degrees. */
    area?: AreaName | Bounds;
    /**
     * Lets the reader zoom with two fingers, a double click, Ctrl and the wheel, or the buttons, and then move the map.
     * One finger scrolls the page until then.
     */
    zoomable?: boolean;
    /** How far the reader can zoom in. */
    maxZoom?: number;
    /** Names of the buttons, for screen readers. */
    zoomLabels?: { in?: string; out?: string };
  }
</script>

<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion';
  import { SvelteSet } from 'svelte/reactivity';
  import ChartRoot from '../chart/ChartRoot.svelte';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import { findTheme } from '../theme/context.js';
  import { loadDetailedWorld, readGeography, type Geography as Regions } from './geography.js';
  import { setMapSettings, type MapSettings } from './mapContext.svelte.js';
  import { MapZoom } from './MapZoom.svelte.js';
  import { areas, createProject, getBounds } from './projection.js';

  let {
    geography: ownGeography,
    projection = 'naturalEarth',
    area,
    zoomable = false,
    maxZoom = 20,
    zoomLabels,
    theme: ownTheme,
    style,
    margin = { top: 0, right: 0, bottom: 0, left: 0 },
    svgRef = $bindable(null),
    children,
    ...others
  }: MapChartProps = $props();

  const options: ChartOptions = {
    chartName: 'MapChart',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    tooltipPayloadSearcher: (entries, index) => (entries && index ? (entries as never)[index] : undefined),
  };

  let isClose = $state(false);
  let details = $state.raw<Regions>();
  const geography = $derived(!ownGeography && isClose && details ? details : readGeography(ownGeography));
  const bounds = $derived(
    typeof area === 'string' ? areas[area] : (area ?? (ownGeography ? getBounds(geography) : areas.world)),
  );
  let box = $state.raw({ x: 0, y: 0, width: 0, height: 0 });
  const zoom = new MapZoom(
    () => box,
    () => maxZoom,
    // Nobody can say how a projection of your own becomes flat.
    (flatness) => createProject(projection, bounds, box, typeof projection === 'function' ? 0 : flatness),
  );
  /** Puts the listeners on the element around the svg. */
  function listen(controls: HTMLElement) {
    const wrapper = controls.parentElement!;
    const measure = () => {
      const { clientWidth, clientHeight } = wrapper;
      const { left = 0, right = 0, top = 0, bottom = 0 } = margin;
      box = { x: left, y: top, width: clientWidth - left - right, height: clientHeight - top - bottom };
      zoom.set(zoom.view);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    const stop = zoom.listen(wrapper, () => !prefersReducedMotion.current);
    return () => {
      observer.disconnect();
      stop();
    };
  }
  const themeAround = findTheme();
  const theme = $derived(ownTheme === undefined ? themeAround?.() : ownTheme);
  /** The buttons look like the tooltip. */
  const colours = $derived.by(() => {
    const background = theme?.tooltip?.contentStyle?.backgroundColor ?? '#fff';
    const color = theme?.typography?.color ?? '#14161f';
    const line = `color-mix(in srgb, ${color} 18%, transparent)`;
    return `border:1px solid var(--tooltip-border, ${line});color:var(--tooltip-color, ${color});background:var(--tooltip-background, ${background})`;
  });
  const isZoomed = $derived(zoom.view.scale > 1);
  const press = (factor: number) =>
    zoom.glideAt({ x: box.x + box.width / 2, y: box.y + box.height / 2 }, factor, !prefersReducedMotion.current);
  const circles: MapSettings['circles'] = new SvelteSet();
  const grounds: MapSettings['grounds'] = new SvelteSet();
  setMapSettings({
    circles,
    grounds,
    get geography() {
      return geography;
    },
    get projection() {
      return projection;
    },
    get area() {
      return bounds;
    },
    get zoom() {
      return zoomable ? zoom : undefined;
    },
    showDetails(value) {
      isClose = value;
      if (!value || ownGeography || details) return;
      loadDetailedWorld().then(
        (loaded) => (details = loaded),
        // The simple borders stay.
        () => {},
      );
    },
  });
</script>

<ChartRoot
  {...others}
  theme={ownTheme}
  {options}
  {margin}
  style={zoomable
    ? {
        touchAction: isZoomed ? 'none' : 'pan-y',
        cursor: isZoomed ? 'grab' : 'default',
        overflow: 'hidden',
        ...style,
      }
    : style}
  footer={zoomable ? controls : undefined}
  bind:svgRef
  {children}
/>

{#snippet button(name: string, factor: number, isOff: boolean, path: string)}
  <button
    type="button"
    aria-label={name}
    title={name}
    disabled={isOff}
    onclick={() => press(factor)}
    style="display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;color:inherit;background:none;cursor:pointer;opacity:{isOff
      ? 0.35
      : 1}"
  >
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  </button>
{/snippet}

{#snippet controls()}
  <div
    {@attach listen}
    class="svelcharts-map-zoom"
    style="position:absolute;right:8px;bottom:8px;display:grid;border-radius:8px;{colours}"
  >
    {@render button(zoomLabels?.in ?? 'Zoom in', 2, zoom.view.scale >= maxZoom, 'M8 3v10M3 8h10')}
    {@render button(zoomLabels?.out ?? 'Zoom out', 1 / 2, !isZoomed, 'M3 8h10')}
  </div>
{/snippet}
