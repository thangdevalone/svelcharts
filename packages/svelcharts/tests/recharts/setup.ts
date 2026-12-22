import { Global } from '../../src/lib/core/util/Global.js';

// These specs expect a browser. The ones that measure text replace the measuring function.
Global.isSsr = false;
