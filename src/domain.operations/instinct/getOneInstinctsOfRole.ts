import { ConstraintError } from 'helpful-errors';

import { asOnlyItem } from '@src/utils/asOnlyItem';
import { enumFilesFromGlob } from '@src/utils/enumFilesFromGlob';

import * as fs from 'node:fs/promises';
import { asInstinctsConfig, type InstinctOfRole } from './asInstinctsConfig';
import { asInstinctsFilesShown } from './asInstinctsFilesShown';
import { asRoleLinkOfInstinctsFile } from './asRoleLinkOfInstinctsFile';

/**
 * .what = the instincts a linked role declares, and the link they were found under
 * .why = the foundation knows no role: it finds `briefs/instincts/instincts.yml` under whichever
 *        `.agent/repo=*\/role=<role>` link the repo holds, so a second consumer adds no line here
 *
 * .note = the link is returned repo-relative, since the hook command guards on it from the
 *         repo root
 */
export const getOneInstinctsOfRole = async (input: {
  repoRoot: string;
  role: string;
}): Promise<{ roleLink: string; instincts: InstinctOfRole[] }> => {
  const found = await enumFilesFromGlob({
    glob: `.agent/repo=*/role=${input.role}/briefs/instincts/instincts.yml`,
    cwd: input.repoRoot,
    dot: true,
  });

  // the role must be linked, and declare its instincts
  if (found.length === 0)
    throw new ConstraintError(
      `no linked role "${input.role}" declares instincts`,
      {
        expected: `.agent/repo=<repo>/role=${input.role}/briefs/instincts/instincts.yml`,
        hint: `enroll the role, then rerun: rhx init --roles ${input.role}`,
      },
    );

  // two repos that both link the role leave the pick ambiguous
  if (found.length > 1)
    throw new ConstraintError(
      `more than one linked role "${input.role}" declares instincts`,
      {
        found: asInstinctsFilesShown({
          repoRoot: input.repoRoot,
          files: found,
        }),
        hint: 'unlink all but one, so the hook runs one set of instincts',
      },
    );

  const file = asOnlyItem({ items: found });
  const roleLink = asRoleLinkOfInstinctsFile({
    repoRoot: input.repoRoot,
    file,
  });
  const { instincts } = asInstinctsConfig({
    raw: await fs.readFile(file, 'utf8'),
  });
  return { roleLink, instincts };
};
