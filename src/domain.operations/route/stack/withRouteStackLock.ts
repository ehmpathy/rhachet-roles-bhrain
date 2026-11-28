import * as os from 'os';
import * as path from 'path';
import { createCache } from 'simple-on-disk-cache';
import { withSimpleMutex } from 'with-simple-mutex';

/**
 * .what = the one machine-wide cache every route stack lock claims its key in
 * .why = a mutex's isolation scope is its cache instance, so it is built once, at module scope
 *        (rule.require.locks-via-with-simple-mutex)
 */
const ROUTE_STACK_MUTEX_CACHE = createCache({
  directory: {
    local: {
      path: path.join(os.tmpdir(), 'rhachet-roles-bhrain', 'mutex'),
    },
  },
});

/**
 * .what = runs one push, pop, or read of a stack under the stack file's lock
 * .why = a push and a pop each change two records — the frames and the bind — and two at once
 *        would interleave them, so a frame could be dropped whose bind never moved
 *
 * .note = the lock spans one transition (a stack file read, one bind write, one stack file
 *         write) — milliseconds — so a 30s lease bounds a stalled owner, and a crashed owner
 *         frees the key within 30s
 * .note = acquire waits at most 5s; a longer wait means a stuck key, and it surfaces loud as a
 *         SimpleMutexAcquireTimeoutError
 */
export const withRouteStackLock = async <TOutput>(input: {
  stackPath: string;
  logic: () => Promise<TOutput>;
}): Promise<TOutput> => {
  const locked = withSimpleMutex(
    async (_: { stackPath: string }) => input.logic(),
    {
      key: ({ stackPath }) => `route-stack.${path.relative('/', stackPath)}`,
      cache: ROUTE_STACK_MUTEX_CACHE,
      lease: { duration: { seconds: 30 } },
      acquire: {
        timeout: { seconds: 5 },
        interval: { milliseconds: 20 },
      },
    },
  );
  return locked({ stackPath: input.stackPath });
};
