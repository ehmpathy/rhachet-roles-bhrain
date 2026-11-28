import * as fs from 'fs';
import * as path from 'path';

import { getRepoRootWithFallback } from '@src/domain.operations/route/guard/getRepoRootWithFallback';

import type { RouteBindCaller } from './asRouteBindCallerFromEnv';
import { asRouteBindPinPath } from './asRouteBindPinPath';
import { getRouteOwnerSeat } from './getRouteOwnerSeat';

/**
 * .what = the route a clone is bound to by its own pin; route null when no live pin
 * .why = the branch bind is one route per branch, so every clone in one worktree read one
 *        route: a clone sent to an incident read "route complete" for the feature route the
 *        branch was bound to (#871). a clone's live pin outranks the branch bind
 *
 * .note = a pin is live while its first line names a route dir that stands, carries no
 *         `.closed`, and whose owner mark is absent or names this seat. a pin left on a closed
 *         or handed-over route is not live, so it never strands a seat
 * .note = an absent pin reads as no pin; any other read fault throws (a doubt, never a guess)
 * .note = route is relative to the cwd, as `getRouteBindByBranch` returns it
 */
export const getRouteBindOfClone = async (input: {
  cwd: string;
  caller: RouteBindCaller;
}): Promise<{ pinPath: string | null; route: string | null }> => {
  // no seat or an invalid key names no pin
  const { seat, key, keyValid } = input.caller;
  if (!seat || !keyValid) return { pinPath: null, route: null };

  // read the pin's first line
  const root = await getRepoRootWithFallback({ from: input.cwd });
  const pinPath = asRouteBindPinPath({ root, seat, key });
  const routeRel = getOnePinLineOrNull({ pinPath });
  if (!routeRel) return { pinPath, route: null };

  // the pin is live only on an open route this seat may drive
  const routeAbs = path.resolve(root, routeRel);
  const isLive = isRouteOpenToSeat({ routeAbs, seat });
  if (!isLive) return { pinPath, route: null };
  return { pinPath, route: path.relative(input.cwd, routeAbs) || '.' };
};

/**
 * .what = the trimmed first line of a pin file; null when the pin is absent
 * .why = only an absent pin is no pin; an unreadable one throws, so a doubt is never read
 *        as "no bind"
 */
const getOnePinLineOrNull = (input: { pinPath: string }): string | null => {
  try {
    return (
      fs.readFileSync(input.pinPath, 'utf-8').split('\n')[0]?.trim() || null
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
};

/**
 * .what = whether a route dir stands, is open, and is driven by this seat or by none
 */
const isRouteOpenToSeat = (input: {
  routeAbs: string;
  seat: string;
}): boolean => {
  if (!fs.existsSync(input.routeAbs)) return false;
  if (fs.existsSync(path.join(input.routeAbs, '.closed'))) return false;
  const owner = getRouteOwnerSeat({ routeAbs: input.routeAbs });
  return owner === null || owner === input.seat;
};
