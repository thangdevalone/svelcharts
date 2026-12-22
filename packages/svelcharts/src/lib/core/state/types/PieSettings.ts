// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/types/PieSettings.ts

import type { TooltipType } from '../../component/DefaultTooltipContent.js';
import type { SVGProps } from '../../platform.js';
import type { SVGPropsNoEvents } from '../../util/svgPropertiesNoEvents.js';
import type { DataKey, LegendType } from '../../util/types.js';
import type { WithoutId } from '../../util/useUniqueId.js';
import type { BasePolarGraphicalItemSettings } from '../graphicalItemsSlice.js';

export type PiePresentationProps = SVGPropsNoEvents<WithoutId<SVGProps<SVGPathElement>>>;

export interface PieSettings extends BasePolarGraphicalItemSettings {
  type: 'pie';
  name: string | number | undefined;
  nameKey: DataKey<any>;
  tooltipType: TooltipType | undefined;

  legendType: LegendType;
  fill: string;

  cx: number | string;
  cy: number | string;
  startAngle: number;
  endAngle: number;
  paddingAngle: number;
  minAngle: number;
  innerRadius: number | string;
  outerRadius: number | string | ((element: any) => number | string);
  maxRadius: number | undefined;
  cornerRadius: number | string | undefined;
  presentationProps: PiePresentationProps | null;
}
