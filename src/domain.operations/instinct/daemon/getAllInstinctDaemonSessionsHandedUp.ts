import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asVersionOrder } from './asVersionOrder';
import { getAllInstinctDaemonRecordsOfDir } from './getAllInstinctDaemonRecordsOfDir';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';

/**
 * .what = every watched session that names a version above `version`
 * .why = a session handed up leaves the old daemon's owed set in silence; this read lets the old
 *        daemon log the handoff, so an operator who reads its log sees where the session went
 *
 * .note = a handoff goes only up (`asVersionOrder`), so a session of a lower version is never one
 *         this daemon handed on; it is another daemon's, and this read skips it
 * .note = a torn or absent session record is skipped, never fatal, as the owed read does
 */
export const getAllInstinctDaemonSessionsHandedUp = async (input: {
  home: string | null;
  version: string;
}): Promise<InstinctDaemonSession[]> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const records = await getAllInstinctDaemonRecordsOfDir<InstinctDaemonSession>(
    { dir: paths.sessionsDir },
  );
  return records
    .map((each) => each.record)
    .filter(
      (session) =>
        asVersionOrder({ a: session.version, b: input.version }) === 1,
    );
};
