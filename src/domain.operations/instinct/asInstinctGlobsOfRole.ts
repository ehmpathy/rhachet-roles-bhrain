import * as path from 'node:path';

/**
 * .what = an entry's rule or ref globs, resolved from the role dir to the repo root
 * .why = `instincts.yml` names its globs from the role dir, as `rubrics.yml` does, so one file
 *        reads the same in every repo; the ask runs from the repo root, through the role link
 *
 * .note = posix join, since a glob is a posix pattern on every host
 */
export const asInstinctGlobsOfRole = (input: {
  globs: string[];
  roleLink: string;
}): string[] =>
  input.globs.map((glob) => path.posix.join(input.roleLink, glob));
