import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';
import { getRepoRootWithFallback } from '@src/domain.operations/route/guard/getRepoRootWithFallback';
import { getOneRouteStatusLineBranch } from '@src/domain.operations/route/statusLine/cache/getOneRouteStatusLineBranch';

import { asRouteStackFilePath } from './asRouteStackFilePath';

/**
 * .what = where a stack verb acts: the repo root, the branch, and the caller's stack file
 * .why = push, pop, and get each start from the same three facts; one read keeps them in step.
 *        none of them moves under a push or a pop, so they are read before the lock is taken
 */
export const getRouteStackScene = async (input: {
  cwd: string;
  caller: RouteBindCaller;
}): Promise<{ root: string; branch: string; stackPath: string }> => {
  const root = await getRepoRootWithFallback({ from: input.cwd });
  const branch = getOneRouteStatusLineBranch({ cwd: root });
  const stackPath = asRouteStackFilePath({
    root,
    branch,
    caller: input.caller,
  });
  return { root, branch, stackPath };
};
