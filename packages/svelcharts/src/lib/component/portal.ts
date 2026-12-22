/** Moves an element into another one while it is mounted. */
export const portalTo = (target: HTMLElement) => (element: HTMLElement) => {
  target.append(element);
  return () => element.remove();
};
