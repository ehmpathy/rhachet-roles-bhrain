import * as path from 'node:path';
import { INSTINCT_DAEMON_CLI_ENTRY } from './INSTINCT_DAEMON_CLI_ENTRY';

describe('INSTINCT_DAEMON_CLI_ENTRY', () => {
  test('it names the daemon cli module beside it, in the contract layer', () => {
    expect(path.basename(INSTINCT_DAEMON_CLI_ENTRY)).toEqual(
      'instinct._.daemon.js',
    );
    expect(path.dirname(INSTINCT_DAEMON_CLI_ENTRY)).toEqual(__dirname);
  });
});
