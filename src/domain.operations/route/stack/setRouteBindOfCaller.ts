import * as path from 'path';

import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';
import { delRouteBind } from '@src/domain.operations/route/bind/delRouteBind';
import { delRouteBindOfClone } from '@src/domain.operations/route/bind/delRouteBindOfClone';
import { setRouteBind } from '@src/domain.operations/route/bind/setRouteBind';
import { setRouteBindOfClone } from '@src/domain.operations/route/bind/setRouteBindOfClone';

/**
 * .what = binds the caller to a route, or to none, through the bind it owns
 * .why = a stack moves the caller's own bind: a seated clone's pin, else the branch bind. a
 *        push never rebinds the branch under a clone that has a seat, so every other clone on
 *        the branch reads the route it read before (#870, #871)
 *
 * .note = idempotent: a rebind to the bound route, or an unbind with no bind, is a no-op
 * .note = route is relative to the repo root, the form a stack frame keeps
 */
export const setRouteBindOfCaller = async (input: {
  root: string;
  route: string | null;
  caller: RouteBindCaller;
}): Promise<void> => {
  // a seated clone moves its own pin
  const { seat } = input.caller;
  if (seat) {
    if (input.route === null) {
      await delRouteBindOfClone({
        cwd: input.root,
        caller: { ...input.caller, seat },
      });
      return;
    }
    await setRouteBindOfClone({
      cwd: input.root,
      route: input.route,
      caller: { ...input.caller, seat },
    });
    return;
  }

  // a shell moves the branch bind, which binds one route alone
  await delRouteBind();
  if (input.route === null) return;
  await setRouteBind({ route: path.join(input.root, input.route) });
};
