import { createCache, type SimpleOnDiskCache } from 'simple-on-disk-cache';
import { withSimpleMutex } from 'with-simple-mutex';

/**
 * .what = the caches this process opened, one per lock dir
 * .why = a lock's isolation scope is the cache instance, so one per dir is reused; a fresh cache
 *        per call is no lock at all (rule.require.locks-via-with-simple-mutex)
 *
 * .note = deliberate mutation of a module-scope memo: a map keyed by dir, written once per dir
 */
const CACHE_BY_DIR = new Map<string, SimpleOnDiskCache>();

/**
 * .what = the one lock cache of a lock dir, opened on first use
 * .why = every hold on one dir must share one cache, or two holds on one key never meet
 */
const getOneDaemonLockCache = (input: { locks: string }): SimpleOnDiskCache => {
  const found = CACHE_BY_DIR.get(input.locks);
  if (found) return found;
  const cache = createCache({
    directory: { local: { path: input.locks } },
    expiration: null,
  });
  CACHE_BY_DIR.set(input.locks, cache);
  return cache;
};

/**
 * .what = run one read-check-write of a daemon record under a short hold on its key
 * .why = two hooks, or a hook and the daemon, that each read a record and rewrite it would race,
 *        and the later write of a stale read drops the other's change. the hold spans the
 *        transition only — one read, one write — never the work the record describes
 *
 * .note = lease 30s: the critical section is local disk ops, well under a second, so a crashed
 *         holder frees the key within half a minute
 * .note = acquire 10s at 25ms: contention is a few seats on one machine
 */
export const withInstinctDaemonHold = async <T>(
  input: { locks: string; key: string },
  logic: () => Promise<T>,
): Promise<T> => {
  const held = withSimpleMutex(async (_: { key: string }) => logic(), {
    key: (holdOf) => holdOf.key,
    cache: getOneDaemonLockCache({ locks: input.locks }),
    lease: { duration: { seconds: 30 } },
    acquire: {
      timeout: { seconds: 10 },
      interval: { milliseconds: 25 },
    },
  });
  return held({ key: input.key });
};
