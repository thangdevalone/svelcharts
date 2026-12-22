// Ported from Recharts 3.11.3 (MIT), commit c4491f1: test/util/cursor/getRadialCursorPoints.spec.ts
import {
  type RadialCursorPoints,
  getRadialCursorPoints,
} from '../../../../src/lib/core/util/cursor/getRadialCursorPoints.js';
import { type PolarCoordinate } from '../../../../src/lib/core/util/types.js';

describe('getRadialCursorPoints', () => {
  it('should add startPoint and endPoint to activeCoordinate', () => {
    const activeCoordinate: PolarCoordinate = {
      angle: 0,
      clockWise: false,
      innerRadius: 0,
      outerRadius: 0,
      x: 0,
      y: 0,
      cx: 10,
      cy: 15,
      radius: 5,
      startAngle: 30,
      endAngle: 60,
    };
    const result = getRadialCursorPoints(activeCoordinate);
    const expected: RadialCursorPoints = {
      points: [
        { x: 14.330127018922195, y: 12.5 },
        { x: 12.5, y: 10.669872981077807 },
      ],
      cx: 10,
      cy: 15,
      radius: 5,
      startAngle: 30,
      endAngle: 60,
    };
    expect(result).toEqual(expected);
  });
});
