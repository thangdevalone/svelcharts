// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/animation/util.ts

/*
 * @description: convert camel case to dash case
 * string => string
 */
export const getDashCase = (name: string) => name.replace(/([A-Z])/g, (v) => `-${v.toLowerCase()}`);

export const getTransitionVal = (props: ReadonlyArray<string>, duration: string | number, easing: string): string =>
  props.map((prop) => `${getDashCase(prop)} ${duration}ms ${easing}`).join(',');
