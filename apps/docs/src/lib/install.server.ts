import { highlight } from './server.js';

export const installCommands = () =>
  Promise.all(
    [
      ['npm', 'npm install svelcharts'],
      ['pnpm', 'pnpm add svelcharts'],
      ['yarn', 'yarn add svelcharts'],
      ['bun', 'bun add svelcharts'],
    ].map(async ([name, command]) => ({ name: name!, ...(await highlight(command!, 'bash')) })),
  );
