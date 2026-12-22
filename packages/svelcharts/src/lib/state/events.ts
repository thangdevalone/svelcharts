import type { DataKey } from '../core/util/types.js';
import { combineChartDirection } from '../core/state/selectors/combiners/cartesianLayout.js';
import type { Coordinate } from '../core/util/types.js';
import { getRelativeCoordinate } from '../core/util/getRelativeCoordinate.js';
import type { ChartState } from './ChartState.svelte.js';

/** What event handlers on the chart are told about the active point. */
export interface MouseHandlerDataParam {
  activeTooltipIndex: number | string | null;
  isTooltipActive: boolean;
  activeIndex: number | string | null;
  activeLabel: string | number | undefined;
  activeDataKey: DataKey<any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
  activeCoordinate: Coordinate | undefined;
}
export type ChartEventHandler<E extends Event = MouseEvent> = (state: MouseHandlerDataParam, event: E) => void;

export interface ChartEventProps {
  onclick?: ChartEventHandler;
  ondblclick?: ChartEventHandler;
  oncontextmenu?: ChartEventHandler;
  onmousedown?: ChartEventHandler;
  ontouchstart?: ChartEventHandler<TouchEvent>;
  /** The tooltip follows the finger. */
  ontouchmove?: ChartEventHandler<TouchEvent>;
  ontouchend?: ChartEventHandler<TouchEvent>;
  onmouseup?: ChartEventHandler;
  onmouseenter?: ChartEventHandler;
  onmouseleave?: ChartEventHandler;
  onmousemove?: ChartEventHandler;
}

type Pointer = { clientX: number; clientY: number };

/**
 * Turns DOM events into the active point. All state is per chart: two charts on a page do not get in each other's way.
 */
export function createChartEvents(chart: ChartState, wrapper: () => HTMLElement, handlers: () => ChartEventProps) {
  const { tooltip } = chart;
  let frame: number | undefined;
  let pointer: Pointer | undefined;
  let moveEvent: MouseEvent | undefined;
  let touchEvent: TouchEvent | undefined;

  const readState = (): MouseHandlerDataParam => ({
    activeTooltipIndex: tooltip.index,
    isTooltipActive: tooltip.isActive,
    activeIndex: tooltip.index,
    activeLabel: tooltip.label,
    activeDataKey: undefined,
    activeCoordinate: tooltip.coordinate,
  });
  const locate = ({ clientX, clientY }: Pointer) =>
    getRelativeCoordinate({ clientX, clientY, currentTarget: wrapper() });

  /** Handles at most one move per frame. The position of the chart is read once, before anything is written. */
  const onFrame = () => {
    frame = undefined;
    if (pointer) tooltip.hover(locate(pointer));
    if (pointer && touchEvent && tooltip.eventType === 'item') {
      tooltip.touchItem(document.elementFromPoint(pointer.clientX, pointer.clientY));
    }
    if (moveEvent) handlers().onmousemove?.(readState(), moveEvent);
    if (touchEvent) handlers().ontouchmove?.(readState(), touchEvent);
    touchEvent = undefined;
    pointer = undefined;
    moveEvent = undefined;
  };
  const cancel = () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    pointer = undefined;
    moveEvent = undefined;
    touchEvent = undefined;
  };

  /** Handles a waiting move at once. A tap sends move and click together, and the click needs to know the point. */
  const flush = () => {
    if (frame === undefined) return;
    cancelAnimationFrame(frame);
    onFrame();
  };

  const onmousemove = (event: MouseEvent) => {
    pointer = { clientX: event.clientX, clientY: event.clientY };
    moveEvent = event;
    frame ??= requestAnimationFrame(onFrame);
  };

  const ontouchmove = (event: TouchEvent) => {
    const [touch] = event.touches;
    if (!touch) return;
    pointer = { clientX: touch.clientX, clientY: touch.clientY };
    touchEvent = event;
    frame ??= requestAnimationFrame(onFrame);
  };

  const step = (key: string) => {
    const { index } = tooltip.keyboard;
    const position = index == null ? -1 : tooltip.positionOf(index);
    const current = index != null && tooltip.isReachable(position) ? position : undefined;
    const count = tooltip.pointCount;

    if (key === 'Enter') {
      if (current !== undefined) tooltip.setKeyboard(!tooltip.keyboard.active, tooltip.indexAt(current));
      return;
    }
    const isForward =
      (key === 'ArrowRight') === (combineChartDirection(chart.layout, chart.xAxes, chart.yAxes) === 'left-to-right');
    let next: number;
    if (current !== undefined) {
      next = current + (isForward ? 1 : -1);
    } else {
      // The active point is gone. Start over at the first one, or at the last when going backwards.
      next = isForward ? 0 : count - 1;
      while (next >= 0 && next < count && !tooltip.isReachable(next)) next += isForward ? 1 : -1;
    }
    if (next >= 0 && next < count) tooltip.setKeyboard(true, tooltip.indexAt(next));
  };

  const forward = (name: keyof ChartEventProps) => (event: MouseEvent | TouchEvent) => {
    flush();
    (handlers()[name] as ChartEventHandler<Event> | undefined)?.(readState(), event);
  };

  return {
    destroy: cancel,
    listeners: {
      onmousemove,
      onmouseenter: (event: MouseEvent) => {
        onmousemove(event);
        handlers().onmouseenter?.(readState(), event);
      },
      onmouseleave: (event: MouseEvent) => {
        cancel(); // or a pending move would bring the tooltip back
        tooltip.leave();
        handlers().onmouseleave?.(readState(), event);
      },
      onclick: (event: MouseEvent) => {
        flush();
        tooltip.click(locate(event));
        handlers().onclick?.(readState(), event);
      },
      ondblclick: forward('ondblclick'),
      oncontextmenu: forward('oncontextmenu'),
      onmousedown: forward('onmousedown'),
      onmouseup: forward('onmouseup'),
      ontouchmove,
      ontouchstart: forward('ontouchstart'),
      ontouchend: forward('ontouchend'),
      onfocusin: ({ target }: FocusEvent) => {
        // Parts such as the handles of a brush have keys of their own.
        if (!(target instanceof Element && target.matches('svg.recharts-surface'))) return;
        if (!chart.props.accessibilityLayer || tooltip.keyboard.active || tooltip.keyboard.index != null) return;
        if (tooltip.pointCount > 0) tooltip.setKeyboard(true, tooltip.indexAt(0));
      },
      onfocusout: () => {
        if (tooltip.keyboard.active) tooltip.keyboard = { ...tooltip.keyboard, active: false };
      },
      onkeydown: (event: KeyboardEvent) => {
        if (!chart.props.accessibilityLayer || event.altKey || event.ctrlKey || event.metaKey) return;
        if (!['ArrowLeft', 'ArrowRight', 'Enter'].includes(event.key)) return;
        // Controls inside the chart keep their own keys.
        if (event.target instanceof Element && event.target.matches('svg.recharts-surface')) event.preventDefault();
        step(event.key);
      },
    },
  };
}
