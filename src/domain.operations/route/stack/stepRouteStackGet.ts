import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';

import type { RouteStackFrame } from './asRouteStackFrames';
import { getRouteBoundOfCaller } from './getRouteBoundOfCaller';
import { getRouteStackFrames } from './getRouteStackFrames';
import { getRouteStackScene } from './getRouteStackScene';
import { withRouteStackLock } from './withRouteStackLock';

/**
 * .what = the bound route and the caller's stack frames, oldest first
 * .why = a driver reads where the path bends before it pops, and a status surface reads the
 *        depth; the read takes the lock so it never sees a frame half moved
 *
 * .note = a top frame whose saved route is already bound is stale: a pop rebound it and
 *         crashed before it dropped the frame. the next pop drops it with no rebind
 */
export const stepRouteStackGet = async (
  input: { cwd: string },
  context: { caller: RouteBindCaller },
): Promise<{
  branch: string;
  bound: string | null;
  frames: RouteStackFrame[];
  isTopStale: boolean;
}> => {
  const { root, branch, stackPath } = await getRouteStackScene({
    cwd: input.cwd,
    caller: context.caller,
  });
  return withRouteStackLock({
    stackPath,
    logic: async () => {
      const frames = getRouteStackFrames({ stackPath });
      const bound = await getRouteBoundOfCaller({
        root,
        cwd: input.cwd,
        caller: context.caller,
      });
      const frameTop = frames[frames.length - 1];
      const isTopStale = !!frameTop && frameTop.saved === bound;
      return { branch, bound, frames, isTopStale };
    },
  });
};
