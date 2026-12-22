import { DEV } from 'esm-env';
import { untrack } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';
import { createEasingFunction, type EasingInput } from '../core/animation/easing.js';
import { matchAnimationItems, type AnimationItem, type AnimationMatchByProp } from '../core/animation/matchBy.js';
import { getTicker } from './ticker.js';

export interface AnimationProps {
  /** `'auto'`: animate unless the user prefers reduced motion or there is too much to draw. */
  isAnimationActive?: boolean | 'auto';
  /** Delay in milliseconds. */
  animationBegin?: number;
  /** In milliseconds. */
  animationDuration?: number;
  animationEasing?: EasingInput;
  onAnimationStart?: () => void;
  onAnimationEnd?: () => void;
}

export interface ItemsAnimationOptions<Item, Layout> {
  items: () => readonly Item[] | undefined;
  layout: () => Layout;
  /** Whether two items are drawn in the same place. Decides if new data is worth an animation. */
  isSameShape: (a: Item, b: Item) => boolean;
  /** Whether two items stand for the same data. */
  isSameData: (a: Item, b: Item) => boolean;
  /** Changes when the plot area moves or changes its size. */
  plotArea: () => unknown;
  props: () => Required<Omit<AnimationProps, 'onAnimationStart' | 'onAnimationEnd'>> & AnimationProps;
  matchBy: () => AnimationMatchByProp<Item>;
  interpolate: () => (
    items: ReadonlyArray<AnimationItem<Item>> | null,
    progress: number,
    layout: Layout,
  ) => ReadonlyArray<Item>;
  /** With more elements than a slow device can move, `'auto'` means no animation. */
  isTooMuch?: () => boolean;
  /** The markup came from the server, which has drawn the final state already. */
  skipEntrance: boolean;
}

/**
 * Moves a series from what is on screen to its new shape. `shown` is what to draw: the items themselves, except while
 * an animation runs. So the server, and a browser without animation, draw the final state without a special case.
 */
export class ItemsAnimation<Item, Layout> {
  #options: ItemsAnimationOptions<Item, Layout>;
  #frame = $state.raw<readonly Item[] | null>(null);
  #target: readonly Item[] | undefined;
  /** What the running animation started from, and that matched with the target. */
  #from: readonly Item[] | null = null;
  #matched: ReadonlyArray<AnimationItem<Item>> | null = null;
  #plotArea: unknown;
  #stop: (() => void) | undefined;
  #skipEntrance: boolean;

  /** From 0 to 1, eased. 1 when nothing is moving. */
  progress = $state.raw(1);
  isAnimating = $state.raw(false);
  /**
   * How much of the series has appeared, from 0 to 1. New data that arrives during the entrance does not start it over:
   * the series changes its shape and goes on appearing from where it was.
   */
  revealed = $state.raw(1);
  #hasAppeared = false;
  #revealedBefore = 0;

  constructor(options: ItemsAnimationOptions<Item, Layout>) {
    this.#options = options;
    this.#skipEntrance = options.skipEntrance;
    // Runs after the DOM was updated and before the browser paints, so the final state never flashes up.
    $effect(() => {
      const items = options.items();
      const isActive = this.#isActive();
      const plotArea = options.plotArea();
      untrack(() => this.#update(items, isActive, plotArea));
    });
    $effect(() => () => this.#stop?.());
  }

  shown: readonly Item[] = $derived.by(() => this.#frame ?? this.#options.items() ?? []);

  #isActive() {
    const { isAnimationActive } = this.#options.props();
    if (isAnimationActive !== 'auto') return isAnimationActive;
    return !prefersReducedMotion.current && !this.#options.isTooMuch?.();
  }

  #update(items: readonly Item[] | undefined, isActive: boolean, plotArea: unknown) {
    const target = this.#target;
    const hasMoved = plotArea !== this.#plotArea;
    this.#target = items;
    this.#plotArea = plotArea;
    if (!isActive || !items) {
      this.#finish();
      this.#hasAppeared = items !== undefined;
      if (items) this.#skipEntrance = false;
      return;
    }
    const { isSameShape, isSameData } = this.#options;
    const matches = (isSame: (a: Item, b: Item) => boolean) =>
      target?.length === items.length && target.every((item, i) => isSame(item, items[i]!));
    if (matches(isSameShape)) return; // only the data behind the shapes has changed; a running animation goes on
    if (hasMoved && matches(isSameData)) {
      // The window was resized, or the legend got its real size. That is no change worth an animation: the shapes follow
      // at once, and a running animation heads for the new place without starting over.
      if (this.#stop) this.#matched = matchAnimationItems(this.#from, items, this.#options.matchBy());
      return;
    }
    if (this.#skipEntrance) {
      this.#skipEntrance = false;
      this.#hasAppeared = true;
      return;
    }
    this.#start(this.#frame ?? target ?? null, items);
  }

  #start(from: readonly Item[] | null, to: readonly Item[]) {
    this.#stop?.();
    const { animationBegin, animationDuration, animationEasing } = this.#options.props();
    this.#from = from;
    this.#matched = matchAnimationItems(from, to, this.#options.matchBy());
    const ease = createEasingFunction(animationEasing) ?? this.#fallbackEasing(animationEasing);
    const draw = (progress: number) => {
      this.#frame = this.#options.interpolate()(this.#matched, progress, this.#options.layout());
      this.progress = progress;
      if (!this.#hasAppeared) this.revealed = Math.min(1, this.#revealedBefore + progress);
    };

    this.#revealedBefore = from === null ? 0 : this.revealed;
    this.isAnimating = true;
    this.#options.props().onAnimationStart?.();
    draw(0);
    const ticker = getTicker();
    const start = ticker.now() + animationBegin;
    this.#stop = ticker.add((now) => {
      if (now < start) return true;
      const elapsed = animationDuration > 0 ? (now - start) / animationDuration : 1;
      if (elapsed < 1) {
        draw(ease(elapsed));
        return true;
      }
      this.#finish();
      this.#hasAppeared = true;
      this.#options.props().onAnimationEnd?.();
      return false;
    });
  }

  #finish() {
    this.#stop?.();
    this.#stop = undefined;
    this.#matched = null;
    this.#from = null;
    this.#frame = null;
    this.progress = 1;
    this.revealed = 1;
    this.isAnimating = false;
  }

  #fallbackEasing(easing: unknown) {
    if (DEV) console.warn(`[svelcharts] Unknown animationEasing "${String(easing)}", using "ease" instead.`);
    return createEasingFunction('ease')!;
  }
}
