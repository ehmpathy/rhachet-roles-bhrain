import * as path from 'node:path';

/**
 * .what = the role link dir an `instincts.yml` sits under, repo-relative
 * .why = the file sits at `<link>/briefs/instincts/instincts.yml`, so the link is three dirs up;
 *        the hook command guards on the link from the repo root
 */
export const asRoleLinkOfInstinctsFile = (input: {
  repoRoot: string;
  file: string;
}): string => {
  const dirOfInstincts = path.dirname(input.file); // <link>/briefs/instincts
  const dirOfBriefs = path.dirname(dirOfInstincts); // <link>/briefs
  const dirOfLink = path.dirname(dirOfBriefs); // <link>
  return path.relative(input.repoRoot, dirOfLink);
};
