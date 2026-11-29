import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getAllInstinctDaemonBreakersOpen } from './getAllInstinctDaemonBreakersOpen';
import { INSTINCT_DAEMON_SCHEMA } from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';

describe('getAllInstinctDaemonBreakersOpen', () => {
  given('[case1] a home with no breakers dir', () => {
    when('[t0] the open breakers are read', () => {
      then('none are open', async () => {
        const home = genTempDir({ slug: 'instinct-daemon-breakers-none' });
        expect(await getAllInstinctDaemonBreakersOpen({ home })).toEqual([]);
      });
    });
  });

  given('[case2] one open breaker, one closed, and a stray draft', () => {
    const scene = useBeforeAll(async () => {
      const home = genTempDir({ slug: 'instinct-daemon-breakers-open' });
      const paths = asInstinctDaemonPaths({ home });
      await setInstinctDaemonRecord({
        path: paths.breakerOf({ envKey: 'prep' }),
        record: { schema: INSTINCT_DAEMON_SCHEMA, faults: 3, open: true },
      });
      await setInstinctDaemonRecord({
        path: paths.breakerOf({ envKey: 'default' }),
        record: { schema: INSTINCT_DAEMON_SCHEMA, faults: 1, open: false },
      });
      await fs.writeFile(
        path.join(
          path.dirname(paths.breakerOf({ envKey: 'prep' })),
          '.prep.json.draft.1.abc',
        ),
        '{',
      );
      return { home };
    });

    when('[t0] the open breakers are read', () => {
      then('only the open one is named', async () => {
        expect(
          await getAllInstinctDaemonBreakersOpen({ home: scene.home }),
        ).toEqual(['prep']);
      });
    });
  });
});
