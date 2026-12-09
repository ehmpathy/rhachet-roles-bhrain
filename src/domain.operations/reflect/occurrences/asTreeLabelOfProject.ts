import * as path from 'path';

import { computeProjectSlug } from '@src/domain.operations/transcript/computeProjectSlug';

/**
 * .what = a short label for the tree a session ran in, read from its project dir
 * .why = trees are compared side by side; the label names the tree and drops the home path
 *
 * .note = a worktree reads as `<repo>-<branch>` (all after `_worktrees/`); a clone reads as
 *         what follows `~/git/`; a dir outside home keeps its slug
 */
export const asTreeLabelOfProject = (input: {
  projectDir: string;
  home: string;
}): string => {
  const slug = path.basename(input.projectDir);
  const homeSlug = computeProjectSlug({ cwd: input.home });
  const rest = slug.startsWith(homeSlug) ? slug.slice(homeSlug.length) : slug;
  const worktree = rest.split('--worktrees-')[1];
  if (worktree) return worktree;
  return rest.replace(/^-git-/, '') || '~';
};
