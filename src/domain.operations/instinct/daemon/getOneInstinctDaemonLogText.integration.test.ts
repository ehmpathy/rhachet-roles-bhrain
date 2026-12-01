import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, getError, given, then, when } from 'test-fns';

import { getOneInstinctDaemonLogText } from './getOneInstinctDaemonLogText';

describe('getOneInstinctDaemonLogText', () => {
  given('[case1] a daemon log on disk', () => {
    const dir = genTempDir({ slug: 'instinct-daemon-log-text' });
    const file = path.join(dir, 'daemon.log');
    fs.writeFileSync(file, 'boot: v1\ntick: 0 sessions\n');

    when('[t0] the log is read', () => {
      then('its text is returned whole', async () => {
        expect(await getOneInstinctDaemonLogText({ path: file })).toEqual(
          'boot: v1\ntick: 0 sessions\n',
        );
      });
    });
  });

  given('[case2] no daemon has run, so no log', () => {
    const dir = genTempDir({ slug: 'instinct-daemon-log-absent' });

    when('[t0] the log is read', () => {
      then('it reads as empty, never a fault', async () => {
        expect(
          await getOneInstinctDaemonLogText({
            path: path.join(dir, 'daemon.log'),
          }),
        ).toEqual('');
      });
    });
  });

  given('[case3] a dir sits where the log should be', () => {
    const dir = genTempDir({ slug: 'instinct-daemon-log-dir' });
    const file = path.join(dir, 'daemon.log');
    fs.mkdirSync(file);

    when('[t0] the log is read', () => {
      then('the fault surfaces, never read as empty', async () => {
        const error = await getError(
          getOneInstinctDaemonLogText({ path: file }),
        );
        expect(error).toMatchObject({ code: 'EISDIR' });
      });
    });
  });
});
