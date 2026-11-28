import { BadRequestError } from 'helpful-errors';
import * as path from 'path';

import { isReviewSubprocess } from '@src/domain.operations/isReviewSubprocess';

import {
  asRouteBindCallerFromEnv,
  type RouteBindCaller,
} from './asRouteBindCallerFromEnv';
import { getRouteBindByBranch } from './getRouteBindByBranch';

/**
 * .what = refuses a `--route` that is not the route this clone is bound to
 * .why = a clone drove an incident route by path (`route.stone.set --route <incident>`) while
 *        its branch stayed bound to a finished route, so its status line read "route complete"
 *        while it worked a stone of another route (#871). a stone verb names the route it acts
 *        on only once the clone is bound to it
 *
 * .note = the bound route is the clone's live pin, else the branch bind (getRouteBindByBranch);
 *         a multi-bind of the branch surfaces as that read throws it, never as "bound none"
 * .note = a review subprocess is exempt: it reads the route of the driver that summoned it
 * .note = a shell with no seat and no key is exempt: it is no clone, and a human (or a test
 *         harness) names `--route` with no bind, as it always has
 * .note = the refusal names the one command that binds it; a keyed driver's carries its key
 */
export const assertRouteIsBoundToClone = async (
  input: { route: string; verb: string; cwd: string },
  context: { caller?: RouteBindCaller; env?: NodeJS.ProcessEnv } = {},
): Promise<void> => {
  // a review subprocess reads its driver's route
  const env = context.env ?? process.env;
  if (isReviewSubprocess({ env })) return;

  // a shell with no seat and no key is no clone; its --route stays free, as before #871
  const caller = context.caller ?? asRouteBindCallerFromEnv({ env });
  if (caller.seat === null && caller.key === null) return;

  // the route this clone is bound to; the same route passes
  const bound = await getRouteBindByBranch({ branch: null }, { caller });
  const routeRel = asRouteRelToCwd({ cwd: input.cwd, route: input.route });
  const boundRel = bound
    ? asRouteRelToCwd({ cwd: input.cwd, route: bound.route })
    : null;
  if (boundRel === routeRel) return;

  // refuse, with the bind command to paste
  throw new BadRequestError(
    `${input.verb} refused: route ${routeRel} is not the route this clone is bound to`,
    {
      bound: boundRel ?? 'none',
      seat: caller.seat ?? undefined,
      key: caller.key ?? undefined,
      hint: asHintOfBind({ routeRel, boundRel, caller }),
    },
  );
};

/**
 * .what = a route path, relative to the cwd, with no trailed slash
 * .why = `--route .behavior/x/` and `.behavior/x` name one route
 */
const asRouteRelToCwd = (input: { cwd: string; route: string }): string => {
  const routeAbs = path.isAbsolute(input.route)
    ? input.route
    : path.join(input.cwd, input.route);
  return path.relative(input.cwd, routeAbs) || '.';
};

/**
 * .what = the hint that names how this caller binds the route
 * .why = a keyed driver binds under its key; a seat binds by its pin, and a second driver
 *        under the seat binds its own; a shell with no seat binds the branch, which binds
 *        one route alone, so it unbinds the first
 */
const asHintOfBind = (input: {
  routeRel: string;
  boundRel: string | null;
  caller: RouteBindCaller;
}): string => {
  const { routeRel, boundRel, caller } = input;
  if (caller.key)
    return `bind it first: rhx route.bind.set --route ${routeRel} --bind-key ${caller.key}`;
  if (!caller.seat && boundRel !== null)
    return `bind it first: rhx route.bind.del && rhx route.bind.set --route ${routeRel}`;
  const hintFirst = `bind it first: rhx route.bind.set --route ${routeRel}`;
  if (!caller.seat || boundRel === null) return hintFirst;
  return `${hintFirst}. a second driver under this seat binds its own: rhx route.bind.set --route ${routeRel} --bind-key <slug>, then --bind-key <slug> on each route.* call`;
};
