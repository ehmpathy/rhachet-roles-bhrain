import * as fs from 'fs';
import * as path from 'path';

/**
 * .what = the seat a route's owner mark names (`<route>/.route/owner.serial`); null when none
 * .why = a route an owner seat drives is bound by that seat alone; the mark is read here and
 *        written by `route.owner` (#863), which this package does not ship yet
 * .note = only an absent file reads as no owner; any other read fault throws
 */
export const getRouteOwnerSeat = (input: {
  routeAbs: string;
}): string | null => {
  const markPath = path.join(input.routeAbs, '.route', 'owner.serial');
  try {
    return fs.readFileSync(markPath, 'utf-8').replace(/\s/g, '') || null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
};
