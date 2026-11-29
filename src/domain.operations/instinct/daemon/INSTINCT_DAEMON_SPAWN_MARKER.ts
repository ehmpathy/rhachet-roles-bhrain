/**
 * .what = the env var the spawner sets on the daemon process, and the value it carries
 * .why = `run` is the daemon loop, owed only to the spawner; a `run` typed by hand, piped, or
 *        redirected would hold its caller forever. the spawner and the `run` guard read one const,
 *        so the two can never drift (rule.require.runtime-guard-vars-in-shared-const)
 */
export const INSTINCT_DAEMON_SPAWN_MARKER = {
  key: 'RHACHET_INSTINCT_DAEMON_SPAWNED',
  value: '1',
} as const;
