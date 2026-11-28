import * as fs from 'fs';
import { BadRequestError } from 'helpful-errors';
import { today } from 'iso-time';
import * as path from 'path';

import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';

import { asRouteRelToRoot } from './asRouteRelToRoot';
import type { RouteStackFrame } from './asRouteStackFrames';
import { getRouteBoundOfCaller } from './getRouteBoundOfCaller';
import { getRouteStackFrames } from './getRouteStackFrames';
import { getRouteStackScene } from './getRouteStackScene';
import { setRouteBindOfCaller } from './setRouteBindOfCaller';
import { setRouteStackFrames } from './setRouteStackFrames';
import { withRouteStackLock } from './withRouteStackLock';

/**
 * .what = saves the bound route on the stack, then binds the caller to another route
 * .why = a driver that meets a subgoal as large as a route drives it with every guard and
 *        review, then pops back to the stone it left (#870)
 *
 * .note = the frame lands before the rebind, and is taken back if the rebind fails, so a crash
 *         never leaves a bind with no frame to return through
 * .note = idempotent: a push of the bound route changes naught (changed = false)
 * .note = a push of a route already saved below is refused: a pop would loop back to it
 */
export const stepRouteStackPush = async (
  input: { route: string; why: string; cwd: string },
  context: { caller: RouteBindCaller },
): Promise<{
  changed: boolean;
  saved: string | null;
  bound: string;
  depth: number;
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
      const pushed = asRouteRelToRoot({
        root,
        cwd: input.cwd,
        route: input.route,
      });

      // refuse a route that does not stand
      if (!fs.existsSync(path.join(root, pushed)))
        throw new BadRequestError(`route directory does not exist: ${pushed}`, {
          hint: 'push a route dir that stands, e.g. --route .behavior/<route>',
        });

      // a push of the bound route changes naught
      if (pushed === bound)
        return {
          changed: false,
          saved: null,
          bound: pushed,
          depth: frames.length,
        };

      // refuse a loop back to a route saved below
      const isSavedBelow = frames.some((frame) => frame.saved === pushed);
      if (isSavedBelow)
        throw new BadRequestError(
          `route ${pushed} is already on the stack; a push would loop`,
          {
            hint: `pop back to it: rhx route.stack pop --from ${bound ?? '<the bound route>'}`,
          },
        );

      // the frame first, then the rebind; take the frame back if the rebind fails
      const frame: RouteStackFrame = {
        saved: bound,
        pushed,
        at: today(),
        why: input.why,
      };
      await setRouteStackFrames({ stackPath, frames: [...frames, frame] });
      try {
        await setRouteBindOfCaller({
          root,
          route: pushed,
          caller: context.caller,
        });
      } catch (error) {
        await setRouteStackFrames({ stackPath, frames });
        throw error;
      }
      return {
        changed: true,
        saved: bound,
        bound: pushed,
        depth: frames.length + 1,
      };
    },
  });
};
