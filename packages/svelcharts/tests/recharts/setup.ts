import * as d3Scales from 'd3-scale';
import { Global } from '../../src/lib/core/util/Global.js';
import { scales } from '../../src/lib/core/util/scale/registry.js';

// Recharts knows every scale of d3 by name.
Object.assign(scales, d3Scales);

// These specs expect a browser. The ones that measure text replace the measuring function.
Global.isSsr = false;
