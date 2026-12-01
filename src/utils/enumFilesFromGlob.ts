import globby from 'globby';

/**
 * .what = enumerates files that match a glob pattern
 * .why = enables consistent file discovery across operations
 */
export const enumFilesFromGlob = async (input: {
  glob: string;
  cwd: string;
  dot?: boolean;
  ignore?: string[];

  /**
   * .what = whether the walk descends through symlinked dirs (default: yes)
   * .why = a `**` walk from a repo root that follows links can reach trees without bound (a
   *        link into a peer worktree, a home dir, a cycle); a caller whose files never sit behind
   *        a link turns it off
   */
  isLinkFollowed?: boolean;
}): Promise<string[]> => {
  const matches = await globby(input.glob, {
    cwd: input.cwd,
    absolute: true,
    onlyFiles: true,
    dot: input.dot,
    ignore: input.ignore ?? [], // globby v11 requires array, not undefined
    followSymbolicLinks: input.isLinkFollowed ?? true,
  });
  return matches;
};
