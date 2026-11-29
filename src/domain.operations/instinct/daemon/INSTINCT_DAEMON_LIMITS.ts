/**
 * .what = every bound the daemon runs within
 * .why = one place names each guard, so verification can trip each at its bound and `get` can
 *        show it (vision q2, q5)
 *
 * .note = tickMs: a stat costs microseconds and a machine holds a handful of sessions, so a few
 *         seconds wakes a judge soon after a stop (fulcrum F002)
 * .note = staleMs: ten missed beats; a crashed owner frees its version within half a minute
 * .note = unlandedAsksPerRange: a range whose cursor failed to land this many times is held until
 *         the daemon restarts; a retry past a settled verdict asks no brain, so the cap bounds the
 *         log and the cursor writes, and the one brain bill was paid once
 */
export const INSTINCT_DAEMON_LIMITS = {
  tickMs: 3_000,
  staleMs: 30_000,
  respawnsPerHour: 5,
  idleExitMs: 600_000,
  faultsToOpen: 3,
  tickFaultsToExit: 3,
  sayTriesCap: 5,
  logCapBytes: 1_048_576,
  logQuietMs: 3_600_000,
  askDeadlineMs: 300_000,
  sayDeadlineMs: 30_000,
  unlandedAsksPerRange: 3,
} as const;
