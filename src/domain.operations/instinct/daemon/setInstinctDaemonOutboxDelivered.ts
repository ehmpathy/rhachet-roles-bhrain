import { rm } from 'node:fs/promises';
import { asInstinctDaemonOutboxOwedToStop } from './asInstinctDaemonOutboxOwedToStop';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getAllInstinctDaemonRecordsOfDir } from './getAllInstinctDaemonRecordsOfDir';
import type { InstinctDaemonOutboxEntry } from './InstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = take every verdict a session's stop owes from its outbox, and clear each one taken
 * .why = the fallback of the wake: what a say could not land reaches the seat by one held stop,
 *        and only then; a verdict taken is removed, so no stop holds for it twice
 *
 * .note = the take sits under the session's hold, which the say holds only to land its outcome,
 *         so a stop never waits out a say; an entry taken mid-say stays gone after it
 */
export const setInstinctDaemonOutboxDelivered = async (input: {
  home: string | null;
  sessionKey: string;
}): Promise<{ texts: string[] }> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const dir = paths.outboxDirOf({ sessionKey: input.sessionKey });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `hold.session.${input.sessionKey}` },
    async () => {
      const entries =
        await getAllInstinctDaemonRecordsOfDir<InstinctDaemonOutboxEntry>({
          dir,
        });
      const owed = asInstinctDaemonOutboxOwedToStop({ entries });
      await Promise.all(owed.map((each) => rm(each.file, { force: true })));
      return { texts: owed.map((each) => each.text) };
    },
  );
};
