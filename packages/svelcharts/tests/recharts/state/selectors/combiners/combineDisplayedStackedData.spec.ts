// Ported from Recharts 3.11.3 (MIT), commit c4491f1: test/state/selectors/combiners/combineDisplayedStackedData.spec.ts
import { describe, it, expect } from 'vitest';
import { combineDisplayedStackedData } from '../../../../../src/lib/core/state/selectors/combiners/combineDisplayedStackedData.js';
import { type ChartDataState } from '../../../../../src/lib/core/state/chartDataSlice.js';
import { type BaseCartesianAxis } from '../../../../../src/lib/core/state/cartesianAxisSlice.js';
import { type DefinitelyStackedGraphicalItem } from '../../../../../src/lib/core/state/types/StackedGraphicalItem.js';

const emptyAxisSettings: BaseCartesianAxis = {
  type: 'number',
  id: 'emptyAxis',
  domain: [],
  dataKey: undefined,
  scale: 'sequential',
  unit: '',
  name: '',
  allowDuplicatedCategory: false,
  allowDataOverflow: false,
  reversed: false,
  includeHidden: false,
};

function createMockBaseCartesianAxis(partialBaseAxis: Partial<BaseCartesianAxis>): BaseCartesianAxis {
  return {
    ...emptyAxisSettings,
    ...partialBaseAxis,
  };
}

describe('combineDisplayedStackedData', () => {
  const emptyChartDataState: ChartDataState = {
    chartData: [],
    dataStartIndex: 0,
    dataEndIndex: 0,
    computedData: undefined,
  };

  it('should return empty array when no cartesian items are provided', () => {
    const result = combineDisplayedStackedData(
      [],
      emptyChartDataState,
      createMockBaseCartesianAxis({ dataKey: undefined }),
    );
    expect(result).toEqual([]);
  });

  it('should stack data points by stack identifier', () => {
    const cartesianItems: ReadonlyArray<DefinitelyStackedGraphicalItem> = [
      {
        data: [
          { value: 10, name: 'a' },
          { value: 20, name: 'b' },
        ],
        id: 'id1',
        dataKey: 'value',
        hide: false,
        stackId: 'a',
        barSize: '',
      },
      {
        data: [
          { value: 30, name: 'a' },
          { value: 40, name: 'b' },
        ],
        id: 'id2',
        dataKey: 'value',
        hide: false,
        stackId: 'a',
        barSize: '',
      },
    ];

    const result = combineDisplayedStackedData(
      cartesianItems,
      emptyChartDataState,
      createMockBaseCartesianAxis({ dataKey: 'name' }),
    );

    expect(result).toEqual([
      { id1: 10, id2: 30 },
      { id1: 20, id2: 40 },
    ]);
  });

  it('should ignore stackIds because another selected down the road handles that', () => {
    const cartesianItems: ReadonlyArray<DefinitelyStackedGraphicalItem> = [
      {
        data: [
          { value: 10, name: 'a' },
          { value: 20, name: 'b' },
        ],
        id: 'id1',
        dataKey: 'value',
        hide: false,
        stackId: 'a',
        barSize: '',
      },
      {
        data: [
          { value: 30, name: 'a' },
          { value: 40, name: 'b' },
        ],
        id: 'id2',
        dataKey: 'value',
        hide: false,
        stackId: 'b',
        barSize: '',
      },
    ];

    const result = combineDisplayedStackedData(
      cartesianItems,
      emptyChartDataState,
      createMockBaseCartesianAxis({ dataKey: 'name' }),
    );

    // merged anyway, stackId will be figured out later
    expect(result).toEqual([
      { id1: 10, id2: 30 },
      { id1: 20, id2: 40 },
    ]);
  });
});
