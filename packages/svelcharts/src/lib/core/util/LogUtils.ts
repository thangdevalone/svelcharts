// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/LogUtils.ts

import { DEV } from 'esm-env';

const isDev = DEV;

export const warn = (condition: boolean, format: string, ...args: any[]) => {
  if (isDev && typeof console !== 'undefined' && console.warn) {
    if (format === undefined) {
      console.warn('LogUtils requires an error message argument');
    }

    if (!condition) {
      if (format === undefined) {
        console.warn(
          'Minified exception occurred; use the non-minified dev environment ' +
            'for the full error message and additional helpful warnings.',
        );
      } else {
        let argIndex = 0;

        console.warn(format.replace(/%s/g, () => args[argIndex++]));
      }
    }
  }
};
