// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/hooks.ts (the parts that need no React)

/**
 * A function that converts pixel coordinates back to data values.
 * @param pixelValue - The pixel coordinate to convert.
 * @returns The closest data value in the domain.
 * @public
 */
export type InverseScaleFunction = (pixelValue: number) => unknown;
