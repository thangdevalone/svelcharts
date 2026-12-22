// Ported from Recharts 3.11.3 (MIT), commit c4491f1: test/util/cursor/getCursorRectangle.spec.ts
import { type CursorRectangle, getCursorRectangle } from '../../../../src/lib/core/util/cursor/getCursorRectangle.js';
import { type ChartOffsetInternal, type Coordinate, type LayoutType } from '../../../../src/lib/core/util/types.js';
import { makeChartOffset } from '../../helper/offsetHelpers';

const activeCoordinate: Coordinate = {
  x: 100,
  y: 170,
};
const offset: ChartOffsetInternal = makeChartOffset({
  left: 10,
  top: 80,
  width: 13,
  height: 17,
});

const tooltipAxisBandSize = 256;

describe('getCursorRectangle', () => {
  describe('horizontal layout', () => {
    it('should return rectangle props', () => {
      const layout = 'horizontal';
      const result = getCursorRectangle(layout, activeCoordinate, offset, tooltipAxisBandSize);
      const expected: CursorRectangle = {
        x: -28,
        y: 80.5,
        width: 256,
        height: 16,
      };
      expect(result).toEqual(expected);
    });
  });

  const otherLayouts: ReadonlyArray<LayoutType> = ['vertical', 'centric', 'radial'];
  describe.each(otherLayouts)('%s layout', (layout: LayoutType) => {
    it('should return rectangle props', () => {
      const result = getCursorRectangle(layout, activeCoordinate, offset, tooltipAxisBandSize);
      const expected: CursorRectangle = {
        x: 10.5,
        y: 42,
        width: 12,
        height: 256,
      };
      expect(result).toEqual(expected);
    });
  });
});
