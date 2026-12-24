import type { CartesianViewBoxRequired } from '../core/util/types.js';
import { unproject, type Project } from './projection.js';

/** What a reader has zoomed to: a place on the unzoomed map moves to `place * scale + offset`. */
export interface View {
  readonly scale: number;
  readonly x: number;
  readonly y: number;
}
export const wholeMap: View = { scale: 1, x: 0, y: 0 };

/** Borders and dots are drawn anew only when the fingers rest. Until then the browser scales the drawing. */
const REST = 140;
/** From this scale on, the map is flat. */
const FLAT_FROM = 1.15;
/** Pixels until a touch or click is a drag. */
const DRAG = 5;

type Point = { x: number; y: number };

export class MapZoom {
  readonly #box: () => CartesianViewBoxRequired;
  readonly #largest: () => number;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #frame: number | undefined;
  /** Where the map is now. */
  view = $state.raw<View>(wholeMap);
  /** Where the map was when borders and dots were drawn. */
  drawn = $state.raw<View>(wholeMap);
  /** 0 for the projection of the map, 1 for a flat one. In between only for a moment. */
  flatness = $state.raw(0);
  readonly #projectWith: ((flatness: number) => Project) | undefined;
  /** Where the reader has zoomed last. */
  #focus: Point | undefined;
  #isAnimated: () => boolean = () => false;

  /** @param projectWith the unzoomed map at a flatness. Left out when the map must not become flat. */
  constructor(box: () => CartesianViewBoxRequired, largest: () => number, projectWith?: (flatness: number) => Project) {
    this.#box = box;
    this.#largest = largest;
    this.#projectWith = projectWith;
  }

  /** Brings what was drawn for another view to where it belongs. */
  readonly transform = $derived.by(() => {
    const { view, drawn } = this;
    if (view === drawn) return undefined;
    const scale = view.scale / drawn.scale;
    return `translate(${view.x - drawn.x * scale} ${view.y - drawn.y * scale}) scale(${scale})`;
  });

  /** The map always fills its box. */
  #fit({ scale, x, y }: View): View {
    const box = this.#box();
    const next = Math.min(Math.max(scale, 1), this.#largest());
    const keep = (offset: number, start: number, size: number) =>
      Math.min(Math.max(offset, (start + size) * (1 - next)), start * (1 - next));
    return next === 1 ? wholeMap : { scale: next, x: keep(x, box.x, box.width), y: keep(y, box.y, box.height) };
  }
  set(view: View): void {
    this.view = this.#fit(view);
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.#settle(), REST);
  }
  #settle() {
    this.drawn = this.view;
    const goal = this.view.scale > FLAT_FROM ? 1 : 0;
    if (this.#projectWith && goal !== this.flatness) this.#bend(goal);
  }
  /** Changes the flatness while the place that the reader looks at stays where it is, in its size. */
  #bend(goal: number) {
    this.#stop();
    const box = this.#box();
    if (!(box.width > 0 && box.height > 0)) return;
    const { x: focusX, y: focusY } = this.#focus ?? { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const middle = [focusX, focusY] as const;
    const isWhole = this.view.scale === 1;
    const start = this.flatness;
    const before = this.#projectWith!(start);
    const place = unproject(before, [
      (middle[0] - this.view.x) / this.view.scale,
      (middle[1] - this.view.y) / this.view.scale,
    ]);
    const sizeOf = (project: Project) =>
      project([place[0], place[1] - 0.5])[1] - project([place[0], place[1] + 0.5])[1];
    const size = sizeOf(before) * this.view.scale;
    const show = (flatness: number) => {
      this.flatness = flatness;
      const project = this.#projectWith!(flatness);
      const [x, y] = project(place);
      const scale = isWhole ? 1 : Math.min(Math.max(size / sizeOf(project), 1), this.#largest());
      this.view = this.drawn = this.#fit({ scale, x: middle[0] - x * scale, y: middle[1] - y * scale });
    };
    if (!this.#isAnimated()) {
      show(goal);
      return;
    }
    let from: number | undefined;
    let last: number | undefined;
    const step = (now: number) => {
      from ??= now;
      // Many dots take longer than a frame. Then it is better to be there at once.
      const isSlow = last !== undefined && now - last > 40;
      last = now;
      const time = isSlow ? 1 : Math.min((now - from) / 280, 1);
      const eased = time * time * (3 - 2 * time);
      show(start + (goal - start) * eased);
      this.#frame = time < 1 ? requestAnimationFrame(step) : undefined;
    };
    this.#frame = requestAnimationFrame(step);
  }

  /** Zooms so that the point stays where it is. */
  zoomAt(point: Point, factor: number): void {
    this.#focus = point;
    const { scale, x, y } = this.view;
    const next = Math.min(Math.max(scale * factor, 1), this.#largest());
    const change = next / scale;
    this.set({ scale: next, x: point.x - (point.x - x) * change, y: point.y - (point.y - y) * change });
  }
  moveBy(dx: number, dy: number): void {
    this.#focus = undefined;
    const { scale, x, y } = this.view;
    this.set({ scale, x: x + dx, y: y + dy });
  }

  /** The same, but gently: for buttons and double clicks. */
  glideAt(point: Point, factor: number, isAnimated: boolean): void {
    this.#stop();
    const start = this.view;
    const goal = Math.min(Math.max(start.scale * factor, 1), this.#largest());
    if (!isAnimated || goal === start.scale) {
      this.zoomAt(point, factor);
      return;
    }
    let from: number | undefined;
    const step = (now: number) => {
      from ??= now;
      const time = Math.min((now - from) / 260, 1);
      const eased = 1 - (1 - time) ** 3;
      const wanted = start.scale * (goal / start.scale) ** eased;
      this.zoomAt(point, wanted / this.view.scale);
      this.#frame = time < 1 ? requestAnimationFrame(step) : undefined;
    };
    this.#frame = requestAnimationFrame(step);
  }
  #stop() {
    if (this.#frame !== undefined) cancelAnimationFrame(this.#frame);
    this.#frame = undefined;
  }

  /** Listens to fingers, mouse and trackpad. One finger scrolls the page until the reader has zoomed in. */
  listen(element: HTMLElement, isAnimated: () => boolean): () => void {
    this.#isAnimated = isAnimated;
    const pointers = new Map<number, Point>();
    let travelled = 0;
    const read = ({ clientX, clientY }: MouseEvent): Point => {
      const { left, top } = element.getBoundingClientRect();
      return { x: clientX - left, y: clientY - top };
    };
    const isOwn = ({ target }: Event) => target instanceof Element && target.closest('button') === null;
    const middleOf = (points: Point[]) => ({
      x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
      y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
    });
    const spreadOf = ([a, b]: Point[]) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0);

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !isOwn(event)) return;
      this.#stop();
      if (pointers.size === 0) travelled = 0;
      if (pointers.size < 2) pointers.set(event.pointerId, read(event));
    };
    const move = (event: PointerEvent) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      const old = [...pointers.values()];
      pointers.set(event.pointerId, read(event));
      const now = [...pointers.values()];
      const [from, to] = [middleOf(old), middleOf(now)];
      const spread = spreadOf(old);
      travelled += Math.hypot(to.x - from.x, to.y - from.y) + Math.abs(spreadOf(now) - spread);
      if (travelled < DRAG) return;
      if (now.length === 2 && spread > 0) this.zoomAt(to, spreadOf(now) / spread);
      if (now.length === 2 || this.view.scale > 1) this.moveBy(to.x - from.x, to.y - from.y);
    };
    const up = ({ pointerId }: PointerEvent) => pointers.delete(pointerId);
    /** A drag is no click, and moves no tooltip. */
    const click = (event: MouseEvent) => {
      if (travelled >= DRAG && this.view.scale > 1 && isOwn(event)) event.stopImmediatePropagation();
      travelled = 0;
    };
    const touchmove = (event: TouchEvent) => {
      if (event.touches.length > 1 || this.view.scale > 1) event.stopImmediatePropagation();
    };
    const wheel = (event: WheelEvent) => {
      // Trackpads send a pinch like this. A plain wheel scrolls the page.
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      this.#stop();
      this.zoomAt(read(event), Math.exp(-Math.min(Math.max(event.deltaY, -60), 60) * 0.012));
    };
    const dblclick = (event: MouseEvent) => {
      if (isOwn(event)) this.glideAt(read(event), event.shiftKey ? 1 / 2 : 2, isAnimated());
    };

    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener('pointerdown', down, { signal });
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', up, { signal });
    window.addEventListener('pointercancel', up, { signal });
    element.addEventListener('click', click, { signal, capture: true });
    element.addEventListener('touchmove', touchmove, { signal, capture: true, passive: true });
    element.addEventListener('wheel', wheel, { signal, passive: false });
    element.addEventListener('dblclick', dblclick, { signal });
    return () => {
      controller.abort();
      this.#stop();
      clearTimeout(this.#timer);
    };
  }
}
