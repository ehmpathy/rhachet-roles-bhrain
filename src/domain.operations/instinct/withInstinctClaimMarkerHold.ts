import { withSimpleMutex } from 'with-simple-mutex';

import * as path from 'node:path';
import { getOneInstinctLockCache } from './getOneInstinctLockCache';

/**
 * .what = run one claim marker's check-then-write while a short hold on that marker is held
 * .why = the asks of one turn pour at once; two that flag one claim would each see the
 *        marker absent and each speak. the hold makes the check and the write one transition,
 *        so the second sees the first's marker and stays quiet
 *
 * .note = lease 30s: the critical section is one stat and one write, well under a second, so a
 *         crashed holder frees the key within half a minute
 * .note = acquire 10s at 25ms: contention is the few instincts of one stop
 */
export const withInstinctClaimMarkerHold = async <T>(
  input: { repoRoot: string; marker: string },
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
  return held({
    key: `hold.marker.${path.relative(input.repoRoot, input.marker).split(path.sep).join('.')}`,
  });
};
