import { asStringsSortedUnique } from '@src/utils/asStringsSortedUnique';
import { enumFilesFromGlob } from '@src/utils/enumFilesFromGlob';

import { asRoleLinkOfInstinctsFile } from './asRoleLinkOfInstinctsFile';
import { asRoleSlugOfRoleLink } from './asRoleSlugOfRoleLink';

/**
 * .what = the slugs of every linked role that declares instincts, sorted, each once
 * .why = a caller who omits `--role` is told which roles they may pass, read from the repo's own
 *        links rather than a list the foundation would have to keep in sync
 */
export const getAllRolesOfInstincts = async (input: {
  repoRoot: string;
}): Promise<string[]> => {
  const found = await enumFilesFromGlob({
    glob: '.agent/repo=*/role=*/briefs/instincts/instincts.yml',
    cwd: input.repoRoot,
    dot: true,
  });
  const slugs = found.map((file) =>
    asRoleSlugOfRoleLink({
      roleLink: asRoleLinkOfInstinctsFile({ repoRoot: input.repoRoot, file }),
    }),
  );
  return asStringsSortedUnique({ lists: [slugs] });
};
