import { withSimpleMutex } from 'with-simple-mutex';

import { getOneInstinctLockCache } from './getOneInstinctLockCache';

/**
 * .what = run the toggle state's read-then-write while a short hold on it is held
 * .why = two `set` calls on one clone that each read the prior state would each write whole, and
 *        the later would drop the earlier's toggle with no word; under the hold the second reads
 *        the first's write. the hold spans the transition only — one read and one file write
 *
 * .note = lease 30s: the critical section is local disk ops, well under a second, so a crashed
 *         holder frees the key within half a minute
 * .note = acquire 10s at 25ms: contention is a seat or two on one machine
 */
export const withInstinctsStateHold = async <T>(
  input: { repoRoot: string },
  logic: () => Promise<T>,
): Promise<T> => {
  const held = withSimpleMutex(async (_: { key: string }) => logic(), {
    key: (holdOf) => holdOf.key,
    cache: getOneInstinctLockCache({ repoRoot: input.repoRoot }),
    lease: { duration: { seconds: 30 } },
    acquire: {
      timeout: { seconds: 10 },
      interval: { milliseconds: 25 },
    },
  });
  return held({ key: 'hold.state' });
};
