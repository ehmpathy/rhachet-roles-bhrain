import { createCache, type SimpleOnDiskCache } from 'simple-on-disk-cache';
import { withSimpleMutex } from 'with-simple-mutex';

import * as path from 'node:path';

/**
 * .what = the dir that holds the claim markers' mutex keys, under one repo
 * .why = the keys sit in the repo's cache, never beside the markers, so a read of the marker
 *        dir meets no lock file
 */
const asInstinctLockDir = (input: { repoRoot: string }): string =>
  path.join(
    input.repoRoot,
    '.agent',
    '.cache',
    'repo=bhrain',
    'role=subconscious',
    'skill=instinct.of',
    'locks',
  );

/**
 * .what = the caches this process opened, one per lock dir
 * .why = a lock's isolation scope is the cache instance, so one per dir is reused; a fresh
 *        cache per call is no lock at all (rule.require.locks-via-with-simple-mutex)
 *
 * .note = deliberate mutation of a module-scope memo: a map keyed by dir, written once per dir
 */
const CACHE_BY_DIR = new Map<string, SimpleOnDiskCache>();
const getOneInstinctLockCache = (input: {
  repoRoot: string;
}): SimpleOnDiskCache => {
  const dir = asInstinctLockDir(input);
  const found = CACHE_BY_DIR.get(dir);
  if (found) return found;
  const cache = createCache({
    directory: { local: { path: dir } },
    expiration: null,
  });
  CACHE_BY_DIR.set(dir, cache);
  return cache;
};

/**
 * .what = run one claim marker's check-then-write while a short hold on that marker is held
 * .why = the soft children of one stop run at once; two that flag one claim would each see the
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
