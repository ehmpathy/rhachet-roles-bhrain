import { createCache, type SimpleOnDiskCache } from 'simple-on-disk-cache';

import * as path from 'node:path';

/**
 * .what = the dir that holds `instinct.of`'s mutex keys, under one repo
 * .why = the keys sit in the repo's cache, never beside the state or the markers, so a read of
 *        either meets no lock file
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
 * .why = a lock's isolation scope is the cache instance, so one per dir is reused across every
 *        hold of `instinct.of`; a fresh cache per call is no lock at all
 *        (rule.require.locks-via-with-simple-mutex)
 *
 * .note = deliberate mutation of a module-scope memo: a map keyed by dir, written once per dir
 */
const CACHE_BY_DIR = new Map<string, SimpleOnDiskCache>();
export const getOneInstinctLockCache = (input: {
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
