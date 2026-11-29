import type { InstinctDaemonOwner } from './InstinctDaemonRecord';

/**
 * .what = whether an owner record still holds its version
 * .why = the lease is a heartbeat, never a pid probe: an owner whose beat is older than the stale
 *        bound has crashed or hung, and its version is free to claim
 *        (rule.forbid.hand-rolled-locks — no liveness rule from a pid)
 *
 * .note = a beat from the future (clock skew) reads live; it ages out like any other
 */
export const isInstinctDaemonOwnerLive = (input: {
  owner: InstinctDaemonOwner | null;
  now: string;
  staleMs: number;
}): boolean => {
  if (input.owner === null) return false;
  const ageMs = Date.parse(input.now) - Date.parse(input.owner.heartbeatAt);
  if (Number.isNaN(ageMs)) return false;
  return ageMs < input.staleMs;
};
