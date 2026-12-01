import { genTempDir, given, then, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneInstinctDaemonBootFault } from './getOneInstinctDaemonBootFault';

describe('getOneInstinctDaemonBootFault', () => {
  given('[case1] a PATH with an executable rhx', () => {
    when('[t0] the daemon boots', () => {
      then('no fault', async () => {
        const dir = genTempDir({ slug: 'instinct-daemon-boot-rhx' });
        await fs.writeFile(path.join(dir, 'rhx'), '#!/bin/sh\n', {
          mode: 0o755,
        });
        expect(
          await getOneInstinctDaemonBootFault({
            pathEnv: [
              genTempDir({ slug: 'instinct-daemon-boot-empty' }),
              dir,
            ].join(path.delimiter),
          }),
        ).toBeNull();
      });
    });
  });

  given('[case2] a PATH whose rhx is not executable', () => {
    when('[t0] the daemon boots', () => {
      then('the fault names rhx and the fix', async () => {
        const dir = genTempDir({ slug: 'instinct-daemon-boot-noexec' });
        await fs.writeFile(path.join(dir, 'rhx'), '#!/bin/sh\n', {
          mode: 0o644,
        });
        const fault = await getOneInstinctDaemonBootFault({ pathEnv: dir });
        expect(fault).toContain('rhx is not on PATH');
        expect(fault).toContain('install rhachet');
      });
    });
  });

  given('[case3] no PATH at all', () => {
    when('[t0] the daemon boots', () => {
      then('the fault names rhx', async () => {
        expect(
          await getOneInstinctDaemonBootFault({ pathEnv: null }),
        ).toContain('rhx is not on PATH');
      });
    });
  });
});
