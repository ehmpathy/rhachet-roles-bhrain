import { isInstinctDaemonRhxOnPath } from './isInstinctDaemonRhxOnPath';

/**
 * .what = why this daemon cannot work, read at boot before it claims its version; null if sound
 * .why = a daemon that claims, then fails every say, holds its version and burns ticks while no
 *        seat is ever woken; a fault named at boot, before the claim, leaves the version free and
 *        the cause in `daemon.log` (vision: fail loud at boot, before the claim — the ehmpathy lesson)
 *
 * .note = the brain stack needs no probe: the daemon module imports it, so an absent stack fails
 *         the import itself, and the spawn's stderr lands in `daemon.log`
 */
export const getOneInstinctDaemonBootFault = async (input: {
  pathEnv: string | null;
}): Promise<string | null> => {
  if (await isInstinctDaemonRhxOnPath({ pathEnv: input.pathEnv })) return null;
  return 'rhx is not on PATH, so no verdict can be said into a seat; install rhachet where the hooks run, then press a stop';
};
