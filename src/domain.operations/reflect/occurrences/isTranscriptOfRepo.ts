import * as path from 'path';

import { computeProjectSlug } from '@src/domain.operations/transcript/computeProjectSlug';

/**
 * .what = did this session run in a clone or worktree of the named repo, on a matched tree?
 * .why = a defect may live in one repo's routes alone; a read scoped to that repo and its
 *        trees isolates it, and leaves every other repo's sessions out of the denominator
 *
 * .note = claude names a transcript's project dir by its session's cwd, slugged
 *         (`computeProjectSlug`), so the match reads the dir name and never another repo's files
 * .note = the layout is the one `@all` searches: `~/git/<org>/<repo>` for the clone, and
 *         `~/git/<org>/_worktrees/<repo>.<branch>` for each worktree
 * .note = the slug flattens `/`, `.`, `_`, and `-` to one glyph, so a repo whose name extends another's
 *         after a hyphen (`rhachet` and `rhachet-roles-bhrain`) reads as a dir inside it; a
 *         read of the short name counts the long name's sessions too. the slug cannot part them
 * .note = `tree` is a glob over the branch (`direct*`, `direction/*`); a main clone holds
 *         whatever branch is checked out, which its dir name cannot say, so a `tree` filter
 *         matches worktrees only
 */
export const isTranscriptOfRepo = (input: {
  projectDir: string;
  home: string;
  repo: { org: string; name: string };
  tree: string | null;
}): boolean => {
  const slug = path.basename(input.projectDir);
  const clone = computeProjectSlug({
    cwd: path.join(input.home, 'git', input.repo.org, input.repo.name),
  });
  const worktrees = computeProjectSlug({
    cwd: `${path.join(input.home, 'git', input.repo.org, '_worktrees', input.repo.name)}.`,
  });

  // a worktree of the repo, on a branch the tree glob matches
  if (slug.startsWith(worktrees))
    return (
      input.tree === null ||
      asTreeRegex({ tree: input.tree }).test(slug.slice(worktrees.length))
    );

  // the clone itself, or a dir inside it; never a tree match
  if (input.tree !== null) return false;
  return slug === clone || slug.startsWith(`${clone}-`);
};

/**
 * .what = a branch glob as a regex over the slugged branch
 * .why = the slug turns `/`, `.`, and `_` into `-`; the glob must be slugged the same way
 */
const asTreeRegex = (input: { tree: string }): RegExp => {
  const slugged = computeProjectSlug({ cwd: input.tree });
  const escaped = slugged
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*');
  return new RegExp(`^${escaped}`);
};
