import { rm } from 'node:fs/promises';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonSessionPressed } from './asInstinctDaemonSessionPressed';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = the doorbell: upsert one session's watch record, under a short hold on its key
 * .why = session start and stop each press it; the press is idempotent, so two hooks cost naught
 *        extra. a press never waits on a brain: it writes one record and returns
 */
export const setInstinctDaemonSessionPressed = async (input: {
  home: string | null;
  press: Omit<InstinctDaemonSession, 'schema' | 'generation'>;
}): Promise<{ session: InstinctDaemonSession; isCursorsReset: boolean }> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const sessionPath = paths.sessionOf({ sessionKey: input.press.sessionKey });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `hold.session.${input.press.sessionKey}` },
    async () => {
      // the prior record; a torn one reads as absent, and this press rewrites it whole
      const { record: prior } =
        await getOneInstinctDaemonRecord<InstinctDaemonSession>({
          path: sessionPath,
        });
      const pressed = asInstinctDaemonSessionPressed({
        prior,
        press: input.press,
      });

      // a downgrade starts the cursors fresh, at the last human prompt
      if (pressed.isCursorsReset)
        await rm(paths.cursorsDirOf({ sessionKey: input.press.sessionKey }), {
          recursive: true,
          force: true,
        });
      await setInstinctDaemonRecord({
        path: sessionPath,
        record: pressed.session,
      });
      return pressed;
    },
  );
};
