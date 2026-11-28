import * as path from 'path';

import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';
import { sanitizeBranchName } from '@src/utils/git/sanitizeBranchName';

/**
 * .what = the stack file of one bind owner: `<root>/.route/.stacks/<branch>[.<seat>[.<key>]].tsv`
 * .why = a stack restores a bind, so it is keyed by whoever owns that bind. a shell binds the
 *        branch, so its stack is the branch's; a seated clone binds its own pin, so its stack
 *        carries its seat (and key), and two clones on one branch never pop each other's frames
 *
 * .note = stacks share one dir so one self-ignored `.gitignore` keeps them out of git; the
 *         root `.route/` dir has tracked route artifacts, so it cannot be ignored whole
 */
export const asRouteStackFilePath = (input: {
  root: string;
  branch: string;
  caller: RouteBindCaller;
}): string => {
  const owner = [
    sanitizeBranchName({ branch: input.branch }),
    input.caller.seat,
    input.caller.seat ? input.caller.key : null,
  ]
    .filter((segment): segment is string => !!segment)
    .join('.');
  return path.join(input.root, '.route', '.stacks', `${owner}.tsv`);
};
