// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Legend.tsx (the parts that need no React)

import type { CartesianPosition } from '../cartesian/getCartesianPosition.js';
import type { CSSProperties } from '../platform.js';
import type { CartesianLayout, Margin, Size } from '../util/types.js';
import type { LegendPayload } from './DefaultLegendContent.js';

type PositionInput = {
  layout?: Props['layout'];
  align?: Props['align'];
  verticalAlign?: Props['verticalAlign'];
};

export function getLayoutForPosition(position: CartesianPosition | undefined): CartesianLayout {
  if (position === 'left' || position === 'right' || position === 'insideLeft' || position === 'insideRight') {
    return 'vertical';
  }

  return 'horizontal';
}

export function getOutsidePositionOffset(
  position: CartesianPosition | undefined,
  offset: number,
  box: Size,
): { top?: number; left?: number } {
  if (position === 'top') {
    return { top: box.height + offset };
  }
  if (position === 'bottom') {
    return { top: -box.height - offset };
  }
  if (position === 'left') {
    return { left: box.width + offset };
  }
  if (position === 'right') {
    return { left: -box.width - offset };
  }
  return {};
}

export function getDefaultPosition(
  style: CSSProperties | undefined,
  props: PositionInput,
  margin: Margin | undefined,
  chartWidth: number,
  chartHeight: number,
  box: Size,
): CSSProperties {
  const { layout, align, verticalAlign } = props;
  let hPos, vPos;

  if (
    !style ||
    ((style.left === undefined || style.left === null) && (style.right === undefined || style.right === null))
  ) {
    if (align === 'center' && layout === 'vertical') {
      hPos = { left: ((chartWidth || 0) - box.width) / 2 };
    } else {
      hPos = align === 'right' ? { right: (margin && margin.right) || 0 } : { left: (margin && margin.left) || 0 };
    }
  }

  if (
    !style ||
    ((style.top === undefined || style.top === null) && (style.bottom === undefined || style.bottom === null))
  ) {
    if (verticalAlign === 'middle') {
      vPos = { top: ((chartHeight || 0) - box.height) / 2 };
    } else {
      vPos =
        verticalAlign === 'bottom' ? { bottom: (margin && margin.bottom) || 0 } : { top: (margin && margin.top) || 0 };
    }
  }

  return { ...hPos, ...vPos };
}

export type LegendItemSorter = 'value' | 'dataKey' | ((item: LegendPayload) => number | string);

export interface Props {
  layout?: CartesianLayout | 'auto';
  align?: 'center' | 'left' | 'right';
  verticalAlign?: 'top' | 'bottom' | 'middle';
  position?: CartesianPosition;
  offset?: number;
}

export function getWidthOrHeight(
  layout: CartesianLayout | undefined,
  height: number | string | undefined,
  width: number | string | undefined,
  maxWidth: number,
): null | { height?: number | string; width?: number | string } {
  if (layout === 'vertical' && height != null) {
    return {
      height,
    };
  }
  if (layout === 'horizontal') {
    return {
      width: width || maxWidth,
    };
  }

  return null;
}
