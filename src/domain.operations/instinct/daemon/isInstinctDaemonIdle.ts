/**
 * .what = whether the daemon has done no work for the idle window
 * .why = the run loop exits on it, so a daemon with no ask and no say for the window frees its
 *        process rather than tick forever over sessions that are quiet
 */
export const isInstinctDaemonIdle = (input: {
  now: Date;
  lastWorkAt: Date;
  idleExitMs: number;
}): boolean =>
  input.now.getTime() - input.lastWorkAt.getTime() >= input.idleExitMs;
