import globby from 'globby';

/**
 * .what = enumerates files that match a glob pattern
 * .why = enables consistent file discovery across operations
 *
 * .note = follow defaults to true, globby's own default; a scan of the repo for its own
 *         records passes false, so a symlinked tree is not walked and a symlink loop ends
 */
export const enumFilesFromGlob = async (input: {
  glob: string;
  cwd: string;
  dot?: boolean;
  ignore?: string[];
  follow?: boolean;
}): Promise<string[]> => {
  const matches = await globby(input.glob, {
    cwd: input.cwd,
    absolute: true,
    onlyFiles: true,
    dot: input.dot,
    ignore: input.ignore ?? [], // globby v11 requires array, not undefined
    followSymbolicLinks: input.follow ?? true,
  });
  return matches;
};
