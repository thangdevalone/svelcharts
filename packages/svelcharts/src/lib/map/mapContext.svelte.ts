import { createContext } from 'svelte';
import { getChart } from '../state/ChartState.svelte.js';
import { createRegionFinder, type Geography, type Position } from './geography.js';
import { createProject, type Bounds, type Project, type ProjectionName, type RawProjection } from './projection.js';
import type { MapZoom, View } from './MapZoom.svelte.js';
import { projectRegions } from './shapes.js';

export interface MapSettings {
  readonly geography: Geography;
  readonly projection: ProjectionName | RawProjection;
  readonly area: Bounds;
  /** What the reader has zoomed to. */
  readonly zoom?: MapZoom;
}

const [getSettings, setMapSettings] = createContext<MapSettings>();
export { setMapSettings };

/** What the parts of a map share. */
export class MapState {
  readonly #chart = getChart('MapChart');
  readonly #settings: MapSettings;
  readonly box = $derived.by(() => this.#chart.plotArea);
  readonly #whole = $derived.by(() => createProject(this.#settings.projection, this.#settings.area, this.box));
  #through({ scale, x, y }: View): Project {
    const whole = this.#whole;
    if (scale === 1) return whole;
    return (position) => {
      const [left, top] = whole(position);
      return [left * scale + x, top * scale + y];
    };
  }
  /** For places, which follow every movement. */
  readonly project = $derived.by(() => (this.#settings.zoom ? this.#through(this.#settings.zoom.view) : this.#whole));
  /** For borders and dots, which take longer to draw. They need `transform` while the map moves. */
  readonly #projectLand = $derived.by(() =>
    this.#settings.zoom ? this.#through(this.#settings.zoom.drawn) : this.#whole,
  );
  get transform() {
    return this.#settings.zoom?.transform;
  }
  readonly find = $derived.by(() => createRegionFinder(this.#settings.geography));

  constructor(part: string) {
    try {
      this.#settings = getSettings();
    } catch {
      throw new Error(`<${part}> has to be inside of a <MapChart>.`);
    }
  }
  getRegions() {
    return projectRegions(this.#settings.geography, this.#projectLand, this.box);
  }
  /** `undefined` for a place that is not on this map. One that the reader has moved out of sight is still on it. */
  place(position: Position): [x: number, y: number] | undefined {
    const [x, y] = this.#whole(position);
    const { box } = this;
    const isInside = x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
    return isInside ? this.project(position) : undefined;
  }
}

export interface MapProjection {
  /** Converts a longitude and a latitude to pixels. `undefined` outside of the map. */
  readonly project: (longitude: number, latitude: number) => [x: number, y: number] | undefined;
}
/** For your own components inside of a map. */
export function useMapProjection(): MapProjection {
  const map = new MapState('useMapProjection');
  return { project: (longitude, latitude) => map.place([longitude, latitude]) };
}
