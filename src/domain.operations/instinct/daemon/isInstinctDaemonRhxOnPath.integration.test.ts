import { genTempDir, given, then, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { isInstinctDaemonRhxOnPath } from './isInstinctDaemonRhxOnPath';

describe('isInstinctDaemonRhxOnPath', () => {
  given('[case1] a PATH with an executable rhx past an empty dir', () => {
    when('[t0] asked', () => {
      then('rhx is on PATH: true', async () => {
        const dir = genTempDir({ slug: 'instinct-rhx-on-path' });
        await fs.writeFile(path.join(dir, 'rhx'), '#!/bin/sh\n', {
          mode: 0o755,
        });
        const empty = genTempDir({ slug: 'instinct-rhx-on-path-empty' });
        expect(
          await isInstinctDaemonRhxOnPath({
            pathEnv: [empty, dir].join(path.delimiter),
          }),
        ).toEqual(true);
      });
    });
  });

  given('[case2] a PATH whose dirs hold no rhx', () => {
    when('[t0] asked', () => {
      then('rhx is absent: false', async () => {
        const empty = genTempDir({ slug: 'instinct-rhx-off-path' });
        expect(await isInstinctDaemonRhxOnPath({ pathEnv: empty })).toEqual(
          false,
        );
      });
    });
  });

  given('[case3] a PATH whose rhx is not executable', () => {
    when('[t0] asked', () => {
      then('the daemon may not run it: false', async () => {
        const dir = genTempDir({ slug: 'instinct-rhx-noexec' });
        await fs.writeFile(path.join(dir, 'rhx'), '#!/bin/sh\n', {
          mode: 0o644,
        });
        expect(await isInstinctDaemonRhxOnPath({ pathEnv: dir })).toEqual(
          false,
        );
      });
    });
  });

  given('[case4] no PATH at all', () => {
    when('[t0] asked', () => {
      then('false', async () => {
        expect(await isInstinctDaemonRhxOnPath({ pathEnv: null })).toEqual(
          false,
        );
      });
    });
  });
});
