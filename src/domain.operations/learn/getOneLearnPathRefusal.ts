import * as path from 'node:path';
import { isLearnPathInRepo } from './isLearnPathInRepo';

/**
 * .what = the dirs a learner close never writes into, relative to the repo root
 * .why = each one holds tool state or harness config a seat's own path guards protect;
 *        a `--file` aimed there would be a write past those guards
 */
const DIRS_DENIED = [
  '.git',
  '.claude',
  path.join('.agent', '.actors'),
  path.join('.agent', '.cache'),
];

/**
 * .what = the one cache dir a learner close may write into: the learner's own
 * .why = the walk journal defaults to a file beside the walk state; the learner writes its own
 *        cache, never another tool's
 */
const DIR_OWN = path.join('.agent', '.cache', 'repo=bhrain', 'role=learner');

/**
 * .what = why a learner close may not write to this real path, or null when it may
 * .why = a close appends a markdown section; it writes only a `.md` inside the repo and
 *        outside the dirs that hold tool state, so a stray `--file` is refused loud
 * .note = expects real paths for both inputs (getOneLearnPathReal), so a symlink is judged
 *         by where it lands
 */
export const getOneLearnPathRefusal = (input: {
  fileReal: string;
  repoRootReal: string;
}): string | null => {
  if (
    !isLearnPathInRepo({ file: input.fileReal, repoRoot: input.repoRootReal })
  )
    return 'sits outside the repo';
  if (path.extname(input.fileReal) !== '.md') return 'is not a .md file';
  const relative = path.relative(input.repoRootReal, input.fileReal);
  if (relative.startsWith(`${DIR_OWN}${path.sep}`)) return null;
  const denied = DIRS_DENIED.find(
    (dir) => relative === dir || relative.startsWith(`${dir}${path.sep}`),
  );
  if (denied) return `sits inside ${denied}/, which holds tool state`;
  return null;
};
