// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/ErrorBar.tsx (the parts that need no React)

/**
 * So usually the direction is decided by the chart layout.
 * Horizontal layout means error bars are vertical means direction=y
 * Vertical layout means error bars are horizontal means direction=x
 *
 * Except! In Scatter chart, error bars can go both ways.
 *
 * So this property is only ever used in Scatter chart, and ignored elsewhere.
 * @public
 */
export type ErrorBarDirection = 'x' | 'y';
