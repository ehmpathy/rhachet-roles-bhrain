import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonBreaker,
} from './InstinctDaemonRecord';
import { setAllInstinctDaemonBreakersClosed } from './setAllInstinctDaemonBreakersClosed';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';

/**
 * .what = where the open breaker's notice to its one told seat sits
 */
const NOTICE_OF_SESS_TOLD = (input: { home: string }): string =>
  asInstinctDaemonOutboxPath({
    home: input.home,
    sessionKey: 'sess-told',
    role: 'daemon',
    slug: 'breaker-open',
    range: { from: 0, to: 0 },
  });

/**
 * .what = a temp home with one open breaker (and its notice to one seat), one closed breaker, and
 *         a stray draft beside them
 */
const genScene = async (): Promise<{ home: string }> => {
  const home = genTempDir({ slug: 'instinct-daemon-breakers' });
  const paths = asInstinctDaemonPaths({ home });
  await setInstinctDaemonRecord({
    path: paths.breakerOf({ envKey: 'prep' }),
    record: {
      schema: INSTINCT_DAEMON_SCHEMA,
      faults: 3,
      open: true,
      faultedAt: '2026-11-29T12:00:00.000Z',
      noticed: ['sess-told'],
    },
  });
  await setInstinctDaemonRecord({
    path: NOTICE_OF_SESS_TOLD({ home }),
    record: { schema: INSTINCT_DAEMON_SCHEMA, text: '🫧 instincts paused' },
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
};

describe('setAllInstinctDaemonBreakersClosed', () => {
  given('[case1] a home with no breaker dir', () => {
    when('[t0] a human closes every breaker', () => {
      then('naught is closed, and it does not throw', async () => {
        const result = await setAllInstinctDaemonBreakersClosed({
          home: genTempDir({ slug: 'instinct-daemon-breakers-none' }),
        });
        expect(result.closed).toEqual([]);
      });
    });
  });

  given('[case2] one open breaker, one closed, and a stray draft', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] a human closes every breaker', () => {
      const result = useBeforeAll(() =>
        setAllInstinctDaemonBreakersClosed({ home: scene.home }),
      );

      then('only the open one is closed', () => {
        expect(result.closed).toEqual(['prep']);
      });

      then(
        'the open one now reads closed with its faults reset and its seats re-armed for a notice',
        async () => {
          const { record } =
            await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({
              path: asInstinctDaemonPaths({ home: scene.home }).breakerOf({
                envKey: 'prep',
              }),
            });
          expect(record).toEqual({
            schema: INSTINCT_DAEMON_SCHEMA,
            faults: 0,
            open: false,
            faultedAt: null,
            noticed: [],
          });
        },
      );

      then(
        'the notice that open queued is withdrawn, so no seat hears it late',
        async () => {
          await expect(
            fs.stat(NOTICE_OF_SESS_TOLD({ home: scene.home })),
          ).rejects.toThrow();
        },
      );

      then('the closed one keeps its fault count', async () => {
        const { record } =
          await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({
            path: asInstinctDaemonPaths({ home: scene.home }).breakerOf({
              envKey: 'default',
            }),
          });
        expect(record?.faults).toEqual(1);
      });
    });

    when('[t1] a human closes every breaker again', () => {
      then('naught is closed twice', async () => {
        const result = await setAllInstinctDaemonBreakersClosed({
          home: scene.home,
        });
        expect(result.closed).toEqual([]);
      });
    });
  });
});
