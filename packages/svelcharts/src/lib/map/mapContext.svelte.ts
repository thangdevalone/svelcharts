import { createContext, onDestroy, untrack } from 'svelte';
import { type SvelteSet } from 'svelte/reactivity';
import { getChart } from '../state/ChartState.svelte.js';
import { createRegionFinder, type Geography, type Position } from './geography.js';
import { createProject, type Bounds, type Project, type ProjectionName, type RawProjection } from './projection.js';
import { createTurn, type Vector } from './globe.js';
import type { GlobeSpin } from './GlobeSpin.svelte.js';
import type { Circle, Ground } from './labels.js';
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
  /** The markers of every part of the map, so that no name covers one. */
  readonly circles: SvelteSet<() => readonly Circle[]>;
  /** The coloured areas, which names avoid. */
  readonly grounds: SvelteSet<() => readonly Ground[]>;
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
  readonly #whole = $derived.by(() =>
    createProject(this.#settings.projection, this.#settings.area, this.box, this.#settings.zoom?.flatness),
  );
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
  /** Tells the names of all markers where these are. */
  addCircles(circles: () => readonly Circle[]): void {
    const all = this.#settings.circles;
    untrack(() => all.add(circles));
    onDestroy(() => all.delete(circles));
  }
  get circles(): readonly Circle[] {
    return [...this.#settings.circles].flatMap((circles) => circles());
  }
  addGrounds(grounds: () => readonly Ground[]): void {
    const all = this.#settings.grounds;
    untrack(() => all.add(grounds));
    onDestroy(() => all.delete(grounds));
  }
  get grounds(): readonly Ground[] {
    return [...this.#settings.grounds].flatMap((grounds) => grounds());
  }
  get scale(): number {
    return this.#settings.zoom?.drawn.scale ?? 1;
  }
  /** Whether countries are large enough to have a shape. */
  get isClose(): boolean {
    return !this.turn && (this.scale > 1 || this.density >= CLOSE);
  }
  /** Pixels per degree where the map was drawn. */
  readonly density = $derived.by(() => {
    if (this.turn) return (this.ball.radius * Math.PI) / 180;
    const [west, south, east, north] = this.#settings.area;
    const [longitude, latitude] = [(west + east) / 2, (south + north) / 2];
    const change = this.#whole([longitude + 1, latitude])[0] - this.#whole([longitude, latitude])[0];
    return Math.abs(change) * this.scale;
  });
  /** Radius of islands without an outline. They grow with the map, and are never so small that they get lost. */
  readonly islandRadius = $derived.by(() => Math.min(Math.max(this.density * 0.2, 1.7), 4.5));
  /** For parts that draw land: gets finer ones when the reader comes close. */
  followDetails(): void {
    $effect(() => {
      const { showDetails } = this.#settings;
      if (!showDetails || !(this.box.width > 0)) return;
      // Whoever zooms wants to see more, however small the map is.
      showDetails(this.isClose);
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
