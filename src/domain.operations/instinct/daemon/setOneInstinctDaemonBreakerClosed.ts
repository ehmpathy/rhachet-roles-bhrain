import { rm } from 'node:fs/promises';
import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonBreaker,
} from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = close one brain env's breaker, if it is open
 * .why = the read and the write run under the breaker's own hold, so a fault counted mid-close is
 *        never lost to the close; a breaker already closed is left as it stands
 */
export const setOneInstinctDaemonBreakerClosed = async (input: {
  home: string | null;
  envKey: string;
}): Promise<{ closed: boolean }> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `breaker.${input.envKey}` },
    async () => {
      const file = paths.breakerOf({ envKey: input.envKey });
      const { record } =
        await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({
          path: file,
        });
      if (!record?.open) return { closed: false };

      // each notice this open queued is now stale: a seat with no address must not hear it later
      await Promise.all(
        (record.noticed ?? []).map((sessionKey) =>
          rm(
            asInstinctDaemonOutboxPath({
              home: input.home,
              sessionKey,
              role: 'daemon',
              slug: 'breaker-open',
              range: { from: 0, to: 0 },
            }),
            { force: true },
          ),
        ),
      );
      await setInstinctDaemonRecord({
        path: file,
        record: {
          schema: INSTINCT_DAEMON_SCHEMA,
          faults: 0,
          open: false,
          faultedAt: null,
          noticed: [],
        },
      });
      return { closed: true };
    },
  );
};
