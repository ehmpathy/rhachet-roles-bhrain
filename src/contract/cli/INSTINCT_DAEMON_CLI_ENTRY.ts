import * as path from 'node:path';

/**
 * .what = the cli module a daemon of THIS package runs, beside this file in `dist/contract/cli/`
 * .why = a daemon serves its own version, so it must run the code that pressed the doorbell, never
 *        whichever bhrain a PATH lookup would find. the contract layer owns its own layout, and
 *        hands the path down to the domain spawn, so the domain never names a contract file
 */
export const INSTINCT_DAEMON_CLI_ENTRY: string = path.join(
  __dirname,
  'instinct._.daemon.js',
);
