import * as path from 'node:path';

/**
 * .what = a file in a dir, as a path relative to the repo root
 * .why = every learner render names a state file the same way a human would type it from the
 *        root, so the join and the relativize live in one place
 */
export const asLearnPathShown = (input: {
  repoRoot: string;
  dir: string;
  name: string;
}): string => path.relative(input.repoRoot, path.join(input.dir, input.name));
