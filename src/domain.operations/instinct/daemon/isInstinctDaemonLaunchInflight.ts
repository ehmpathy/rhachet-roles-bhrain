import type { InstinctDaemonLaunch } from './InstinctDaemonRecord';

/**
 * .what = whether a launched daemon may still be about to claim its owner record
 * .why = a launch within the stale window is in flight; past it, the child crashed before it
 *        claimed, and a fresh press may launch again
 */
export const isInstinctDaemonLaunchInflight = (input: {
  launch: InstinctDaemonLaunch | null;
  now: string;
  staleMs: number;
}): boolean => {
  if (!input.launch) return false;
  const age = Date.parse(input.now) - Date.parse(input.launch.launchedAt);
  return age >= 0 && age < input.staleMs;
};
