// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/SunburstChart.tsx (the parts that need no React)

import { readEntryFill } from '../fill/fillDefinitions.js';
import type { RechartsFill } from '../fill/RechartsFill.js';
import { polarToCartesian } from '../util/PolarUtils.js';
import { scaleLinear } from '../util/scale/d3Scales.js';
import type { Coordinate, GeometrySector } from '../util/types.js';

export interface SunburstData {
  [key: string]: any;
  name?: string;
  value?: number;
  fill?: string | RechartsFill;
  children?: ReadonlyArray<SunburstData>;
}

export interface SunburstSector extends GeometrySector {
  /** Path to the node in the data, as the tooltip finds it: `[0]children[2]`. */
  tooltipIndex: string;
  tooltipPosition: Coordinate;
  /** The own colour, or the one of the nearest ancestor that has one. */
  fill: string | undefined;
  depth: number;
  /** Position of the sector of the first ring that this one belongs to. */
  branch: number;
  payload: SunburstData;
}

const childrenOf = (node: SunburstData): ReadonlyArray<SunburstData> =>
  (node.children ?? []).filter((child) => child != null && typeof child === 'object');

const getMaxDepthOf = (node: SunburstData): number =>
  1 + childrenOf(node).reduce((depth, child) => Math.max(depth, getMaxDepthOf(child)), 0);

const numberOf = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

export interface SunburstLayoutOptions {
  data: SunburstData;
  dataKey: string;
  cx: number;
  cy: number;
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  ringPadding: number;
  /** Colour of the sectors that have and inherit none, by the position of their first ring. */
  fill: (branch: number) => string | undefined;
}

export function computeSunburstSectors({
  data,
  dataKey,
  cx,
  cy,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  ringPadding,
  fill: chartFill,
}: SunburstLayoutOptions): SunburstSector[] {
  // Without a total, the first ring is the whole.
  const total =
    numberOf(data[dataKey]) || childrenOf(data).reduce((sum, child) => sum + numberOf(child[dataKey]), 0) || 1;
  const toAngle = scaleLinear()
    .domain([0, total])
    .range([0, endAngle - startAngle]);
  const thickness = (outerRadius - innerRadius) / getMaxDepthOf(data);
  const sectors: SunburstSector[] = [];

  function drawArcs(
    nodes: ReadonlyArray<SunburstData>,
    radius: number,
    initialAngle: number,
    parentFill: string | undefined,
    parentIndex: string | undefined,
    depth: number,
    parentBranch: number | undefined,
  ) {
    let currentAngle = initialAngle;
    nodes.forEach((node, i) => {
      if (node == null || typeof node !== 'object') return;
      const tooltipIndex = parentIndex === undefined ? `[${i}]` : `${parentIndex}children[${i}]`;
      const start = currentAngle;
      const arcLength = toAngle(numberOf(node[dataKey])) ?? NaN;
      currentAngle += arcLength;
      const branch = parentBranch ?? i;
      const fill = readEntryFill(node).color ?? parentFill ?? chartFill(branch);
      sectors.push({
        cx,
        cy,
        innerRadius: radius,
        outerRadius: radius + thickness,
        startAngle: start,
        endAngle: start + arcLength,
        tooltipIndex,
        tooltipPosition: polarToCartesian(cx, cy, radius + thickness / 2, start),
        fill,
        depth,
        branch,
        payload: node,
      });
      drawArcs(node.children ?? [], radius + thickness + ringPadding, start, fill, tooltipIndex, depth + 1, branch);
    });
  }

  drawArcs(data.children ?? [], innerRadius, startAngle, undefined, undefined, 1, undefined);
  return sectors;
}
