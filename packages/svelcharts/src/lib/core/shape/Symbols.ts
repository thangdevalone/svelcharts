// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Symbols.tsx (the parts that need no React)

import {
  type SymbolType as D3SymbolType,
  symbolCircle,
  symbolCross,
  symbolDiamond,
  symbolSquare,
  symbolStar,
  symbolTriangle,
  symbolWye,
} from 'd3-shape';
import { upperFirst } from '../util/DataUtils.js';
import type { SymbolType } from '../util/types.js';

/**
 * @public
 */
export type SizeType = 'area' | 'diameter';

interface SymbolFactory {
  [type: string]: D3SymbolType;
}

const symbolFactories: SymbolFactory = {
  symbolCircle,
  symbolCross,
  symbolDiamond,
  symbolSquare,
  symbolStar,
  symbolTriangle,
  symbolWye,
};

const RADIAN = Math.PI / 180;

export const getSymbolFactory = (type: SymbolType) => {
  const name = `symbol${upperFirst(type)}`;

  return symbolFactories[name] || symbolCircle;
};

export const calculateAreaSize = (size: number, sizeType: SizeType, type: SymbolType) => {
  if (sizeType === 'area') {
    return size;
  }

  switch (type) {
    case 'cross':
      return (5 * size * size) / 9;
    case 'diamond':
      return (0.5 * size * size) / Math.sqrt(3);
    case 'square':
      return size * size;
    case 'star': {
      const angle = 18 * RADIAN;

      return 1.25 * size * size * (Math.tan(angle) - Math.tan(angle * 2) * Math.tan(angle) ** 2);
    }
    case 'triangle':
      return (Math.sqrt(3) * size * size) / 4;
    case 'wye':
      return ((21 - 10 * Math.sqrt(3)) * size * size) / 8;
    default:
      return (Math.PI * size * size) / 4;
  }
};

/**
 * Returns how far a symbol reaches horizontally from its center, in pixels.
 * Useful to connect a line to the edge of a symbol, because most symbols are narrower than their size.
 *
 * @param type symbol type
 * @param size symbol size, interpreted according to `sizeType`
 * @param sizeType how to interpret `size`
 * @returns the largest horizontal distance of the symbol outline from its center
 */
export function getSymbolHalfWidth(type: SymbolType, size: number, sizeType: SizeType): number {
  let halfWidth = 0;
  const track = (x: number) => {
    halfWidth = Math.max(halfWidth, Math.abs(x));
  };
  // d3 symbols draw themselves through a canvas-like path context; we only need the x coordinates
  const context = {
    moveTo: track,
    lineTo: track,
    closePath: () => {},
    arc: (x: number, _y: number, r: number) => track(Math.abs(x) + r),
    bezierCurveTo: (_x1: number, _y1: number, _x2: number, _y2: number, x: number) => track(x),
    quadraticCurveTo: (_x1: number, _y1: number, x: number) => track(x),
    arcTo: (_x1: number, _y1: number, x2: number) => track(x2),
    rect: (x: number, _y: number, w: number) => {
      track(x);
      track(x + w);
    },
    ellipse: (x: number, _y: number, radiusX: number) => track(Math.abs(x) + radiusX),
  };
  getSymbolFactory(type).draw(context, calculateAreaSize(size, sizeType, type));
  return halfWidth;
}

export const registerSymbol = (key: string, factory: D3SymbolType) => {
  symbolFactories[`symbol${upperFirst(key)}`] = factory;
};
