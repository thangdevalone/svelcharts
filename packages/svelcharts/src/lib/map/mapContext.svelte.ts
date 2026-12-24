import { createContext } from 'svelte';
import { getChart } from '../state/ChartState.svelte.js';
import { createRegionFinder, type Geography, type Position } from './geography.js';
import { createProject, type Bounds, type Project, type ProjectionName, type RawProjection } from './projection.js';
import { createTurn, type Vector } from './globe.js';
import type { GlobeSpin } from './GlobeSpin.svelte.js';
import type { MapZoom, View } from './MapZoom.svelte.js';
import { projectOnBall, projectRegions } from './shapes.js';

export interface MapSettings {
  readonly geography: Geography;
  readonly projection: ProjectionName | RawProjection;
  readonly area: Bounds;
  /** What the reader has zoomed to. */
  readonly zoom?: MapZoom;
  /** Set when the map is a ball. */
  readonly globe?: GlobeSpin;
  /** Is told whether the map is so close that simple borders look like it. */
  readonly showDetails?: (isClose: boolean) => void;
}

/** Pixels per degree from which on finer borders make a difference. A map of the world has 2 or 3. */
const CLOSE = 5;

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
  /** Size and place of a globe. There is some room around it for what flies above the ground. */
  readonly ball = $derived.by(() => {
    const { x, y, width, height } = this.box;
    return { x: x + width / 2, y: y + height / 2, radius: Math.max(Math.min(width, height) / 2, 0) * 0.93 };
  });
  /** `undefined` for a flat map. */
  readonly turn: ((position: Position) => Vector) | undefined = $derived.by(() =>
    this.#settings.globe ? createTurn(this.#settings.globe.rotation) : undefined,
  );
  get geography() {
    return this.#settings.geography;
  }
  /** Where something on the ball is drawn, at a height above the ground. */
  onBall([x, y]: Vector, height = 0): [x: number, y: number] {
    const { ball } = this;
    return [ball.x + x * ball.radius * (1 + height), ball.y - y * ball.radius * (1 + height)];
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
  /** For parts that draw borders: gets finer ones when the reader comes close. */
  followDetails(): void {
    $effect(() => {
      const { area, zoom, showDetails } = this.#settings;
      if (!showDetails || !(this.box.width > 0)) return;
      const [west, south, east, north] = area;
      const [longitude, latitude] = [(west + east) / 2, (south + north) / 2];
      const [left] = this.#whole([longitude, latitude]);
      const [right] = this.#whole([longitude + 1, latitude]);
      showDetails(Math.abs(right - left) * (zoom?.drawn.scale ?? 1) >= CLOSE);
    });
  }
  getRegions() {
    if (this.turn) return projectOnBall(this.geography, this.turn, (vector) => this.onBall(vector));
    return projectRegions(this.#settings.geography, this.#projectLand, this.box);
  }
  /** `undefined` for a place that is not on this map. One that the reader has moved out of sight is still on it. */
  place(position: Position): [x: number, y: number] | undefined {
    if (this.turn) {
      const turned = this.turn(position);
      return turned[2] > 0 ? this.onBall(turned) : undefined;
    }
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
