import { createContext } from 'svelte';
import { getChart } from '../state/ChartState.svelte.js';
import { createRegionFinder, type Geography, type Position } from './geography.js';
import { createProject, type Bounds, type ProjectionName, type RawProjection } from './projection.js';
import { projectRegions } from './shapes.js';

export interface MapSettings {
  readonly geography: Geography;
  readonly projection: ProjectionName | RawProjection;
  readonly area: Bounds;
}

const [getSettings, setMapSettings] = createContext<MapSettings>();
export { setMapSettings };

/** What the parts of a map share. */
export class MapState {
  readonly #chart = getChart('MapChart');
  readonly #settings: MapSettings;
  readonly box = $derived.by(() => this.#chart.plotArea);
  readonly project = $derived.by(() => createProject(this.#settings.projection, this.#settings.area, this.box));
  readonly find = $derived.by(() => createRegionFinder(this.#settings.geography));

  constructor(part: string) {
    try {
      this.#settings = getSettings();
    } catch {
      throw new Error(`<${part}> has to be inside of a <MapChart>.`);
    }
  }
  getRegions() {
    return projectRegions(this.#settings.geography, this.project, this.box);
  }
  /** `undefined` for a place that is not on this map. */
  place(position: Position): [x: number, y: number] | undefined {
    const [x, y] = this.project(position);
    const { box } = this;
    const isInside = x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
    return isInside ? [x, y] : undefined;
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
