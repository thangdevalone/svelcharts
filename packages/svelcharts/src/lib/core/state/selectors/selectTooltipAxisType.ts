// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/selectTooltipAxisType.ts (the parts that need no React)

/**
 * angle, radius, X, Y, and Z axes all have domain and range and scale and associated settings
 */
export type AllAxisTypes = 'xAxis' | 'yAxis' | 'zAxis' | 'radiusAxis' | 'angleAxis';

/**
 * Z axis is never displayed and so it lacks ticks and tick settings.
 */
export type RenderableAxisType = 'xAxis' | 'yAxis' | 'angleAxis' | 'radiusAxis';
