/** Moves a finger over an element. */
export function touchMove(element: Element, clientX: number, clientY: number): void {
  element.dispatchEvent(createEvent(element, clientX, clientY));
}

function createEvent(target: Element, clientX: number, clientY: number): Event {
  try {
    const touches = [new Touch({ identifier: 1, target, clientX, clientY })];
    return new TouchEvent('touchmove', { bubbles: true, touches, changedTouches: touches });
  } catch {
    // Safari does not let scripts create touches.
    const touches = [{ identifier: 1, target, clientX, clientY }];
    return Object.assign(new Event('touchmove', { bubbles: true }), { touches, changedTouches: touches });
  }
}
