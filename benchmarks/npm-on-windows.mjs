// Tachometer starts npm in a way that newer versions of Node refuse on Windows.
import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import { promisify } from 'node:util';

const { execFile } = childProcess;
const allow = (file, options) => ({ ...options, shell: file === 'npm.cmd' });
childProcess.execFile = Object.assign((file, args, options, done) => execFile(file, args, allow(file, options), done), {
  [promisify.custom]: (file, args, options) => promisify(execFile)(file, args, allow(file, options)),
});
syncBuiltinESMExports();
