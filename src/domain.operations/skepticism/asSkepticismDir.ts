import * as path from 'node:path';

/**
 * .what = the `.skepticism/` dir: in the bound route, or the repo root where none is bound
 * .why = a record lives beside the work that skepticized it; a repo with no bound route still
 *        holds its records in one place
 *
 * .note = pure: the caller reads the bind, since the bind reader is anchored at the process cwd
 */
export const asSkepticismDir = (input: {
  repoRoot: string;
  route: string | null;
}): string => path.join(input.repoRoot, input.route ?? '.', '.skepticism');
