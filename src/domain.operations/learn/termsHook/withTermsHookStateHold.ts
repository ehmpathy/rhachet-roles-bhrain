import { createCache, type SimpleOnDiskCache } from 'simple-on-disk-cache';
import { withSimpleMutex } from 'with-simple-mutex';

import * as path from 'node:path';

/**
 * .what = the dir that holds the term hook state's mutex keys, under one repo
 * .why = the keys sit in the repo's cache, never beside the state file, so the hook's
 *        presence check meets no lock file
 */
const asTermsHookLockDir = (input: { repoRoot: string }): string =>
  path.join(
    input.repoRoot,
    '.agent',
    '.cache',
    'repo=bhrain',
    'role=learner',
    'skill=learn.terms.hook',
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
const getOneTermsHookLockCache = (input: {
  repoRoot: string;
}): SimpleOnDiskCache => {
  const dir = asTermsHookLockDir(input);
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
 * .what = run the state's read-then-write while a short hold on it is held
 * .why = two `set on` calls that each read `disabled` would both write and both report
 *        `added`; under the hold the second reads the first's write and settles as a no-op.
 *        the hold spans the transition only — one presence read and one file write
 *
 * .note = lease 30s: the critical section is local disk ops, well under a second, so a crashed
 *         holder frees the key within half a minute
 * .note = acquire 10s at 25ms: contention is a seat or two on one machine
 */
export const withTermsHookStateHold = async <T>(
  input: { repoRoot: string },
  logic: () => Promise<T>,
): Promise<T> => {
  const held = withSimpleMutex(async (_: { key: string }) => logic(), {
    key: (holdOf) => holdOf.key,
    cache: getOneTermsHookLockCache({ repoRoot: input.repoRoot }),
    lease: { duration: { seconds: 30 } },
    acquire: {
      timeout: { seconds: 10 },
      interval: { milliseconds: 25 },
    },
  });
  return held({ key: 'hold.state' });
};
