// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/Global.ts

const parseIsSsrByDefault = (): boolean =>
  !(typeof window !== 'undefined' && window.document && Boolean(window.document.createElement) && window.setTimeout);

/**
 * @public
 */
export const Global = {
  isSsr: parseIsSsrByDefault(),
};
