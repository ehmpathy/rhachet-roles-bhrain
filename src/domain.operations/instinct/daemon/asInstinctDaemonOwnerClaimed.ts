import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonOwner,
} from './InstinctDaemonRecord';
import { isInstinctDaemonOwnerLive } from './isInstinctDaemonOwnerLive';

/**
 * .what = the owner record after one claim or beat by `pid`
 * .why = one transition, three cases: a live owner that is me beats; a live owner that is another
 *        refuses me; a stale or absent owner is claimed, its generation bumped so any write of the
 *        old owner still in flight is discarded when it lands
 */
export const asInstinctDaemonOwnerClaimed = (input: {
  owner: InstinctDaemonOwner | null;
  version: string;
  pid: number;
  now: string;
  staleMs: number;
}):
  | { claimed: true; ownerNext: InstinctDaemonOwner }
  | { claimed: false; ownerHeld: InstinctDaemonOwner } => {
  const isLive = isInstinctDaemonOwnerLive({
    owner: input.owner,
    now: input.now,
    staleMs: input.staleMs,
  });

  // another live owner holds the version
  if (isLive && input.owner && input.owner.pid !== input.pid)
    return { claimed: false, ownerHeld: input.owner };

  // my own live beat: same generation, fresh heartbeat
  if (isLive && input.owner)
    return {
      claimed: true,
      ownerNext: { ...input.owner, heartbeatAt: input.now },
    };

  // a stale or absent owner: claim, with the next generation
  return {
    claimed: true,
    ownerNext: {
      schema: INSTINCT_DAEMON_SCHEMA,
      version: input.version,
      pid: input.pid,
      heartbeatAt: input.now,
      generation: (input.owner?.generation ?? 0) + 1,
    },
  };
};
