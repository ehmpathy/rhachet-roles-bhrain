import { BadRequestError } from 'helpful-errors';
import * as path from 'path';

import {
  asRouteBindCallerFromEnv,
  type RouteBindCaller,
} from './asRouteBindCallerFromEnv';
import { getAllBindFlagsByBranch } from './getAllBindFlagsByBranch';
import { getRouteBindOfClone } from './getRouteBindOfClone';
import { MESSAGE_OF_MULTI_BIND } from './MESSAGE_OF_MULTI_BIND';

/**
 * .what = looks up the bound route for the current (or given) branch
 * .why = enables auto-lookup of --route from bind flag files
 *
 * .note = for the current context (branch: null), the caller clone's live pin outranks the
 *         branch bind (#871); a keyed driver reads its own pin or none, never the seat's pin
 *         nor the branch's (#872). a shell with no seat reads the branch bind, as before
 * .note = context.caller defaults to the caller the env names (`asRouteBindCallerFromEnv`)
 */
export const getRouteBindByBranch = async (
  input: { branch: string | null },
  context: { caller?: RouteBindCaller } = {},
): Promise<{ route: string } | null> => {
  // the current context reads the clone's pin first
  if (input.branch === null) {
    const caller =
      context.caller ?? asRouteBindCallerFromEnv({ env: process.env });
    const routeOfPin = await getRouteBindOfCallerOrFallthrough({ caller });
    if (routeOfPin !== FALLTHROUGH) return routeOfPin;
  }

  // scan for bind flag files
  const { branch, flagFiles } = await getAllBindFlagsByBranch({
    branch: input.branch,
  });

  // no flags found → not bound
  if (flagFiles.length === 0) return null;

  // multiple flags found → ambiguity error
  if (flagFiles.length > 1)
    throw new BadRequestError(
      `${MESSAGE_OF_MULTI_BIND}. use --route to disambiguate`,
      { branch, flagFiles },
    );

  // derive route path: flag is at <route>/.route/.bind.*.flag
  const flagPath = flagFiles[0]!;
  const routeDir =
    path.relative(process.cwd(), path.dirname(path.dirname(flagPath))) || '.';
  return { route: routeDir };
};

/**
 * .what = the mark that the caller has no pin of its own and reads the branch bind
 */
const FALLTHROUGH = Symbol('fallthrough');

/**
 * .what = the caller's pinned route, null for a keyed driver with no pin, or FALLTHROUGH
 * .why = a keyed driver never reads past its own pin; a seat with no live pin, and a shell,
 *        read the branch bind
 * .note = a key that is not one file name segment is refused, never read as a path
 */
const getRouteBindOfCallerOrFallthrough = async (input: {
  caller: RouteBindCaller;
}): Promise<{ route: string } | null | typeof FALLTHROUGH> => {
  if (!input.caller.keyValid)
    throw new BadRequestError(
      `ROUTE_BIND_KEY=${input.caller.key} is not a driver key`,
      {
        hint: 'a key is 1 to 64 of [A-Za-z0-9_-], one file name segment of the pin .route/.seats/<seat>.<key>.route',
      },
    );
  const pin = await getRouteBindOfClone({
    cwd: process.cwd(),
    caller: input.caller,
  });
  if (pin.route !== null) return { route: pin.route };
  if (input.caller.key !== null) return null;
  return FALLTHROUGH;
};
