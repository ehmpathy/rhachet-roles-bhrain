import * as fs from 'fs';
import { BadRequestError } from 'helpful-errors';
import * as path from 'path';

import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';

import { asRouteRelToRoot } from './asRouteRelToRoot';
import { getRouteBoundOfCaller } from './getRouteBoundOfCaller';
import { getRouteStackFrames } from './getRouteStackFrames';
import { getRouteStackScene } from './getRouteStackScene';
import { setRouteBindOfCaller } from './setRouteBindOfCaller';
import { setRouteStackFrames } from './setRouteStackFrames';
import { withRouteStackLock } from './withRouteStackLock';

/**
 * .what = rebinds the caller to the route the top frame saved, then drops that frame
 * .why = the return half of a push: the driver lands back on the route, and the stone, it left
 *
 * .note = the rebind lands before the frame drops, so a crash between them leaves a frame whose
 *         saved route is already bound; that frame reads `stale`, and the next pop drops it
 *         with no rebind (stale = true)
 * .note = `--from <route>` pops only while that route is bound, so a pop never lands on a
 *         route the caller did not mean to leave
 * .note = an empty stack, and a saved route whose dir is gone, are refused
 */
export const stepRouteStackPop = async (
  input: { from: string | null; cwd: string },
  context: { caller: RouteBindCaller },
): Promise<{
  stale: boolean;
  bound: string | null;
  depth: number;
  stackPath: string;
}> => {
  const { root, stackPath } = await getRouteStackScene({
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

      // refuse an empty stack
      const frameTop = frames[frames.length - 1];
      if (!frameTop)
        throw new BadRequestError(
          'the route stack is empty; there is no frame to pop',
          {
            bound: bound ?? 'none',
            hint: "push one first: rhx route.stack push --route <route> --why '<why>'",
          },
        );
      const framesBelow = frames.slice(0, -1);

      // refuse a pop from a route that is not bound
      const from = input.from
        ? asRouteRelToRoot({ root, cwd: input.cwd, route: input.from })
        : null;
      if (from !== null && from !== bound)
        throw new BadRequestError(
          `pop --from ${from} refused: the bound route is ${bound ?? 'none'}`,
          {
            hint: `pop from the bound route: rhx route.stack pop --from ${bound ?? '<route>'}`,
          },
        );

      // a stale frame: its rebind already landed; drop it alone
      if (frameTop.saved === bound) {
        await setRouteStackFrames({ stackPath, frames: framesBelow });
        return { stale: true, bound, depth: framesBelow.length, stackPath };
      }

      // refuse a saved route whose dir is gone
      if (
        frameTop.saved !== null &&
        !fs.existsSync(path.join(root, frameTop.saved))
      )
        throw new BadRequestError(
          `the saved route ${frameTop.saved} no longer stands; a pop would bind a route that is gone`,
          {
            stack: path.relative(input.cwd, stackPath),
            hint: 'restore the route dir, or remove its last line from the stack file',
          },
        );

      // rebind first, then drop the frame
      await setRouteBindOfCaller({
        root,
        route: frameTop.saved,
        caller: context.caller,
      });
      await setRouteStackFrames({ stackPath, frames: framesBelow });
      return {
        stale: false,
        bound: frameTop.saved,
        depth: framesBelow.length,
        stackPath,
      };
    },
  });
};
