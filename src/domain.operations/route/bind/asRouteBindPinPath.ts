import * as path from 'path';

/**
 * .what = the path of a clone's pin: `<root>/.route/.seats/<seat>.route`, or
 *         `<root>/.route/.seats/<seat>.<key>.route` for a keyed driver under the seat
 * .why = one home for the pin path; the bash bind read and the status line read the same
 */
export const asRouteBindPinPath = (input: {
  root: string;
  seat: string;
  key: string | null;
}): string =>
  path.join(
    input.root,
    '.route',
    '.seats',
    input.key ? `${input.seat}.${input.key}.route` : `${input.seat}.route`,
  );
