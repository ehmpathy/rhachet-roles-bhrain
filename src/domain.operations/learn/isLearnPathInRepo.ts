import * as path from 'node:path';

/**
 * .what = whether an absolute file path sits inside the repo root
 * .why = a learner skill appends only inside the repo, so a `--file` of `../x` or `/etc/x`
 *        never writes past the path guards a seat's tools enforce
 */
export const isLearnPathInRepo = (input: {
  file: string;
  repoRoot: string;
}): boolean => {
  const relative = path.relative(input.repoRoot, path.normalize(input.file));
  return (
    relative !== '' &&
    relative !== '..' &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
};
