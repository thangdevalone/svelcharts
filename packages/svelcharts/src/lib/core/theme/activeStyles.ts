// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/theme/activeStyles.ts (the parts that need no React)

import { isValidElement } from '../platform.js';
import { hasOwnColors, withoutColors } from './dataEntryStyles.js';
import type { ColorStyles2D } from './themeFill.js';

/**
 * Merges the `active` theme styles with the styles of the active representation.
 *
 * @param activeStyle `active` slice of the graphical item theme
 * @param ownStyles styles of the active representation, such as an `activeDot` object
 * @returns theme styles to apply to the active representation, without the ones that `ownStyles` override.
 * Undefined if there is nothing to apply.
 */
export function resolveThemedActiveStyles(
  activeStyle: ColorStyles2D | undefined,
  ownStyles: unknown,
): ColorStyles2D | undefined {
  if (activeStyle == null || ownStyles == null || typeof ownStyles !== 'object') {
    return activeStyle;
  }
  const { fillOpacity, strokeOpacity, strokeWidth, strokeDasharray }: ColorStyles2D = ownStyles;
  const themeStyles = hasOwnColors(ownStyles) ? withoutColors(activeStyle) : activeStyle;
  if (fillOpacity == null && strokeOpacity == null && strokeWidth == null && strokeDasharray == null) {
    return Object.keys(themeStyles).length > 0 ? themeStyles : undefined;
  }
  const result: ColorStyles2D = { ...themeStyles };
  if (fillOpacity != null) {
    delete result.fillOpacity;
  }
  if (strokeOpacity != null) {
    delete result.strokeOpacity;
  }
  if (strokeWidth != null) {
    delete result.strokeWidth;
  }
  if (strokeDasharray != null) {
    delete result.strokeDasharray;
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

/**
 * Returns the theme styles for a single active representation, or undefined if the theme does not apply to it.
 *
 * The theme applies if Recharts renders the default shape: the option is `true`, a predefined symbol name
 * (such as `activeDot="diamond"` or `activeShape="star"`), or an object.
 * A data entry or an object that sets its own `fill` or `stroke` drops the theme colors,
 * and keeps the other theme styles.
 * A custom shape (function or React element) ignores the theme.
 *
 * @param activeOption the `activeDot`, `activeShape`, or `activeBar` prop
 * @param themedActiveStyles result of {@link useThemedActiveStyles}, or the `active` slice of the graphical item theme
 * @param entry data entry, if this graphical item renders one shape per data entry
 */
export function getActiveStyleOverrides(
  activeOption: unknown,
  themedActiveStyles: ColorStyles2D | undefined,
  entry?: unknown,
): ColorStyles2D | undefined {
  const themeStyles = hasOwnColors(entry) ? withoutColors(themedActiveStyles) : themedActiveStyles;
  if (activeOption === true || typeof activeOption === 'string') {
    return themeStyles;
  }
  if (activeOption != null && typeof activeOption === 'object' && !isValidElement(activeOption)) {
    return resolveThemedActiveStyles(themeStyles, activeOption);
  }
  return undefined;
}
