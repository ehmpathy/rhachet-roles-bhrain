import * as fs from 'fs';
import { BadRequestError, MalfunctionError } from 'helpful-errors';
import * as path from 'path';

import { findsertGitignore } from '@src/domain.operations/route/gitignore/findsertGitignore';
import { getRepoRootWithFallback } from '@src/domain.operations/route/guard/getRepoRootWithFallback';

import type { RouteBindCaller } from './asRouteBindCallerFromEnv';
import { asRouteBindPinPath } from './asRouteBindPinPath';
import { getRouteOwnerSeat } from './getRouteOwnerSeat';

/**
 * .what = the `.gitignore` of the seats dir: a pin belongs to one clone, never to git
 */
const GITIGNORE_OF_SEATS =
  '# route pins belong to one clone; never tracked\n*\n';

/**
 * .what = writes a clone's pin (`<root>/.route/.seats/<seat>[.<key>].route`) to a route
 * .why = the bind is per clone: two clones in one tree each bind their own route, and the
 *        branch bind stays as it was for every clone with no pin (#871, #872)
 *
 * .note = idempotent: a rebind overwrites the pin; the pin is this clone's alone
 * .note = refuses a closed route, and a route whose owner mark names another seat, so a pin
 *         is never written that the read would then ignore
 * .note = atomic (a temp file, then a rename), then read back
 */
export const setRouteBindOfClone = async (input: {
  cwd: string;
  route: string;
  caller: RouteBindCaller & { seat: string };
}): Promise<{
  route: string;
  pinPath: string;
  seat: string;
  key: string | null;
}> => {
  const { seat, key } = input.caller;
  const root = await getRepoRootWithFallback({ from: input.cwd });
  const routeAbs = path.resolve(input.cwd, input.route);
  const routeRel = path.relative(root, routeAbs) || '.';

  // refuse a route dir that does not stand
  if (!fs.existsSync(routeAbs))
    throw new BadRequestError(`route directory does not exist: ${routeRel}`, {
      hint: 'bind a route dir that stands, e.g. --route .behavior/<route>',
    });

  // refuse a closed route
  const closedPath = path.join(routeAbs, '.closed');
  if (fs.existsSync(closedPath))
    throw new BadRequestError(
      `route ${routeRel} is closed; a clone binds an open route`,
      { closed: path.relative(input.cwd, closedPath) },
    );

  // refuse a route another seat drives
  const owner = getRouteOwnerSeat({ routeAbs });
  if (owner !== null && owner !== seat)
    throw new BadRequestError(
      `route ${routeRel} is driven by seat ${owner}, and this clone is seat ${seat}`,
      {
        owner: path.relative(
          input.cwd,
          path.join(routeAbs, '.route', 'owner.serial'),
        ),
        hint: `seat ${owner} hands it over, or a human clears the owner mark`,
      },
    );

  // write the pin, atomic, into an ignored dir, then read it back
  const pinPath = asRouteBindPinPath({ root, seat, key });
  await findsertGitignore({
    dir: path.dirname(pinPath),
    content: GITIGNORE_OF_SEATS,
  });
  const pinPathTemp = `${pinPath}.tmp.${process.pid}`;
  fs.writeFileSync(pinPathTemp, `${routeRel}\n`);
  fs.renameSync(pinPathTemp, pinPath);
  const routeReadBack = fs
    .readFileSync(pinPath, 'utf-8')
    .split('\n')[0]
    ?.trim();
  if (routeReadBack !== routeRel)
    throw new MalfunctionError(
      'the pin read back a route other than the one written',
      {
        pinPath,
        written: routeRel,
        readBack: routeReadBack,
      },
    );
  return {
    route: path.relative(input.cwd, routeAbs) || '.',
    pinPath,
    seat,
    key,
  };
};
