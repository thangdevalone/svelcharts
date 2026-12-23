// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Text.tsx (the background)

import { isNumber } from '../util/DataUtils.js';
import type { TextAnchor, TextBackgroundProps } from './Text.js';

const defaultBackgroundPadding = { x: 4, y: 2 } as const;

/**
 * The geometry of the text bounding box, in the text's own coordinate system.
 */
export type TextBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type TextPathMetrics = {
  pathLength: number;
  textLength: number;
  textHeight: number;
  startOffset: number;
};

export type TextPathBackgroundGeometry = {
  start: number;
  length: number;
  strokeWidth: number;
};

export function resolveBackgroundPadding(padding: TextBackgroundProps['padding']): { x: number; y: number } {
  if (isNumber(padding)) {
    return { x: padding, y: padding };
  }
  return {
    x: padding?.x ?? defaultBackgroundPadding.x,
    y: padding?.y ?? defaultBackgroundPadding.y,
  };
}

/**
 * Returns the rectangle of the text background, or null if there is no text to put a background behind.
 * @param textBox bounding box of the text element
 * @param padding padding around the text
 * @returns background rectangle
 */
export function getTextBackgroundRect(textBox: TextBox, padding: TextBackgroundProps['padding']): TextBox | null {
  if (textBox.width <= 0 || textBox.height <= 0) {
    return null;
  }
  const { x: paddingX, y: paddingY } = resolveBackgroundPadding(padding);
  return {
    x: textBox.x - paddingX,
    y: textBox.y - paddingY,
    width: textBox.width + 2 * paddingX,
    height: textBox.height + 2 * paddingY,
  };
}

export function getTextPathBackgroundGeometry(
  metrics: TextPathMetrics,
  padding: TextBackgroundProps['padding'],
  textAnchor: TextAnchor,
): TextPathBackgroundGeometry | null {
  const { pathLength, textLength, textHeight, startOffset } = metrics;
  if (pathLength <= 0 || textLength <= 0 || textHeight <= 0) {
    return null;
  }

  const { x: paddingX, y: paddingY } = resolveBackgroundPadding(padding);
  let anchorOffset = 0;
  if (textAnchor === 'middle') {
    anchorOffset = textLength / 2;
  } else if (textAnchor === 'end') {
    anchorOffset = textLength;
  }
  const unclampedStart = startOffset - anchorOffset - paddingX;
  const unclampedEnd = startOffset - anchorOffset + textLength + paddingX;
  const start = Math.max(0, Math.min(pathLength, unclampedStart));
  const end = Math.max(0, Math.min(pathLength, unclampedEnd));

  if (end <= start) {
    return null;
  }

  return {
    start,
    length: end - start,
    strokeWidth: textHeight + 2 * paddingY,
  };
}

export function resolveBackgroundSettings(
  background: boolean | TextBackgroundProps | undefined,
): TextBackgroundProps | undefined {
  if (background === true) {
    return {};
  }
  return background || undefined;
}

/**
 * Resolves the label background from the explicit prop and the theme.
 *
 * - `false` always wins and draws no background.
 * - `undefined` uses the theme value, so a theme can turn backgrounds on by default.
 * - `true` draws the background with the theme styles.
 * - An object is merged key by key over the theme styles.
 *
 * @param explicit the `background` prop as the user set it
 * @param fromTheme the `background` from the label theme
 * @returns the background to draw
 */
export type LabelBackground = boolean | TextBackgroundProps | undefined;

export function resolveLabelBackground(explicit: LabelBackground, fromTheme: LabelBackground): LabelBackground {
  if (explicit === false) {
    return false;
  }
  if (explicit == null) {
    return fromTheme;
  }
  const themeStyles = typeof fromTheme === 'object' ? fromTheme : undefined;
  if (explicit === true) {
    return themeStyles ?? true;
  }
  if (themeStyles == null) {
    return explicit;
  }
  return { ...themeStyles, ...explicit };
}
