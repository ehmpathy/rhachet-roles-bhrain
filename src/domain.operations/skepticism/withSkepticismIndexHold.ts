import { createCache, type SimpleOnDiskCache } from 'simple-on-disk-cache';
import { withSimpleMutex } from 'with-simple-mutex';

import * as path from 'node:path';

/**
 * .what = the dir that holds the skepticism index's mutex keys, under one cwd
 * .why = the keys sit in the repo's cache, never beside the records, so a read of the
 *        records dir meets no lock file
 */
const asSkepticismLockDir = (input: { cwd: string }): string =>
  path.join(
    input.cwd,
    '.agent',
    '.cache',
    'repo=bhrain',
    'role=skeptic',
    'skill=skepticism.record',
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
const getOneSkepticismLockCache = (input: {
  cwd: string;
}): SimpleOnDiskCache => {
  const dir = asSkepticismLockDir(input);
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
 * .what = run the index's read-cases-then-write while a short hold on the records dir is held
 * .why = two writers that each read the cases and rewrite the index would otherwise race, and
 *        the later write of a stale read drops the other's row for good. the hold spans the
 *        transition only — a dir read and one file write — never the record's own write
 *
 * .note = lease 30s: the critical section is local disk ops, well under a second, so a crashed
 *         holder frees the key within half a minute
 * .note = acquire 10s at 25ms: contention is a seat or two on one machine
 */
export const withSkepticismIndexHold = async <T>(
  input: { cwd: string; dir: string },
  logic: () => Promise<T>,
): Promise<T> => {
  const held = withSimpleMutex(async (_: { key: string }) => logic(), {
    key: (holdOf) => holdOf.key,
    cache: getOneSkepticismLockCache({ cwd: input.cwd }),
    lease: { duration: { seconds: 30 } },
    acquire: {
      timeout: { seconds: 10 },
      interval: { milliseconds: 25 },
    },
  });
  return held({ key: `hold.index.${path.relative(input.cwd, input.dir)}` });
};
