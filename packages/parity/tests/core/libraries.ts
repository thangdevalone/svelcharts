import * as theirArea from 'recharts/es6/cartesian/Area.js';
import * as theirBar from 'recharts/es6/cartesian/Bar.js';
import * as theirFunnel from 'recharts/es6/cartesian/Funnel.js';
import * as theirLine from 'recharts/es6/cartesian/Line.js';
import * as theirScatter from 'recharts/es6/cartesian/Scatter.js';
import * as theirSankey from 'recharts/es6/chart/Sankey.js';
import * as theirPie from 'recharts/es6/polar/Pie.js';
import * as theirRadar from 'recharts/es6/polar/Radar.js';
import * as theirRadialBar from 'recharts/es6/polar/RadialBar.js';
import * as theirChartUtils from 'recharts/es6/util/ChartUtils.js';
import * as theirActive from 'recharts/es6/util/getActiveCoordinate.js';
import * as theirTicks from 'recharts/es6/util/scale/getNiceTickValues.js';
import * as theirScale from 'recharts/es6/util/scale/RechartsScale.js';
import * as ourArea from 'svelcharts/core/cartesian/Area.js';
import * as ourBar from 'svelcharts/core/cartesian/Bar.js';
import * as ourFunnel from 'svelcharts/core/cartesian/Funnel.js';
import * as ourLine from 'svelcharts/core/cartesian/Line.js';
import * as ourScatter from 'svelcharts/core/cartesian/Scatter.js';
import * as ourSankey from 'svelcharts/core/chart/Sankey.js';
import * as ourPie from 'svelcharts/core/polar/Pie.js';
import * as ourRadar from 'svelcharts/core/polar/Radar.js';
import * as ourRadialBar from 'svelcharts/core/polar/RadialBar.js';
import * as ourChartUtils from 'svelcharts/core/util/ChartUtils.js';
import * as ourActive from 'svelcharts/core/util/getActiveCoordinate.js';
import * as ourTicks from 'svelcharts/core/util/scale/getNiceTickValues.js';
import * as ourScale from 'svelcharts/core/util/scale/RechartsScale.js';

/** Loosely typed on purpose: the tests feed both libraries input that their types would refuse. */
export type Library = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export const theirs: Library = {
  ...theirArea,
  ...theirBar,
  ...theirFunnel,
  ...theirLine,
  ...theirScatter,
  ...theirSankey,
  ...theirPie,
  ...theirRadar,
  ...theirRadialBar,
  ...theirChartUtils,
  ...theirActive,
  ...theirTicks,
  ...theirScale,
};

export const ours = {
  ...ourArea,
  ...ourBar,
  ...ourFunnel,
  ...ourLine,
  ...ourScatter,
  ...ourSankey,
  ...ourPie,
  ...ourRadar,
  ...ourRadialBar,
  ...ourChartUtils,
  ...ourActive,
  ...ourTicks,
  ...ourScale,
} as unknown as Library;
