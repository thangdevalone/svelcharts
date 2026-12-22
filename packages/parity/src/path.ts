export interface PathCommand {
  code: string;
  args: number[];
}

const argumentCount: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const numberPattern = /[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/iy;
const flagPattern = /[\s,]*([01])/y;
const commandPattern = /[\s,]*([a-z])/iy;

/** Parses path data into absolute commands, with H and V written as L, so that equal shapes compare as equal. */
export function parsePath(d: string): PathCommand[] {
  const commands: PathCommand[] = [];
  let position = 0;
  let [x, y, startX, startY] = [0, 0, 0, 0];

  const read = (pattern: RegExp) => {
    pattern.lastIndex = position;
    const match = pattern.exec(d);
    if (match) position = pattern.lastIndex;
    return match?.[1];
  };

  let letter = read(commandPattern);
  while (letter !== undefined) {
    const code = letter.toUpperCase();
    const count = argumentCount[code];
    if (count === undefined) throw new Error(`Unknown path command ${letter} in ${d}`);
    const args: number[] = [];
    for (let i = 0; i < count; i++) {
      // Arc flags may be written without a separator: a1 1 0 0110 10.
      const value = read(code === 'A' && (i === 3 || i === 4) ? flagPattern : numberPattern);
      if (value === undefined) throw new Error(`Expected a number at ${position} in ${d}`);
      args.push(Number(value));
    }
    const relative = letter !== code;

    if (code === 'Z') {
      [x, y] = [startX, startY];
      commands.push({ code, args });
    } else if (code === 'H' || code === 'V') {
      if (code === 'H') x = args[0]! + (relative ? x : 0);
      else y = args[0]! + (relative ? y : 0);
      commands.push({ code: 'L', args: [x, y] });
    } else {
      if (relative) {
        for (let i = code === 'A' ? 5 : 0; i < count; i++) args[i]! += (i - (code === 'A' ? 5 : 0)) % 2 ? y : x;
      }
      [x, y] = args.slice(-2) as [number, number];
      if (code === 'M') [startX, startY] = [x, y];
      commands.push({ code, args });
    }

    const next = read(commandPattern);
    if (next !== undefined) letter = next;
    else if (position < d.trimEnd().length && count > 0) {
      // Repeated arguments continue the command; after a move they are lines.
      letter = code === 'M' ? (relative ? 'l' : 'L') : letter;
    } else letter = undefined;
  }
  return commands;
}
