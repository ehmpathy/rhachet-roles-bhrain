import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';
import { getRouteBindByBranch } from '@src/domain.operations/route/bind/getRouteBindByBranch';

import { asRouteRelToRoot } from './asRouteRelToRoot';

/**
 * .what = the route the caller is bound to now, relative to the repo root; null when unbound
 * .why = a frame keeps routes relative to the root, and the bind read answers relative to the
 *        cwd, so this one read puts the bound route in the frame's form
 *
 * .note = read under the stack lock: a push or a pop moves this bind
 */
export const getRouteBoundOfCaller = async (input: {
  root: string;
  cwd: string;
  caller: RouteBindCaller;
}): Promise<string | null> => {
  const bind = await getRouteBindByBranch(
    { branch: null },
    { caller: input.caller },
  );
  if (!bind) return null;
  return asRouteRelToRoot({
    root: input.root,
    cwd: input.cwd,
    route: bind.route,
  });
};
