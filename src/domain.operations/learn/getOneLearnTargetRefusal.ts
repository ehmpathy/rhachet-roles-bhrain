import * as fs from 'node:fs';
import * as path from 'node:path';
import { getOneLearnPathReal } from './getOneLearnPathReal';
import { getOneLearnPathRefusal } from './getOneLearnPathRefusal';

/**
 * .what = the absolute file a `--file` target names, and why a close may not write it, or null
 * .why = `open` checks the target the same way `close` will, so a bad `--file` refuses before
 *        the seat records fourteen answers, never after; one check, two callers, no drift
 * .note = a relative target is read from the repo root; judged by real paths, so a symlinked dir
 *         is judged by where the write would land
 */
export const getOneLearnTargetRefusal = (input: {
  target: string;
  repoRoot: string;
}): { file: string; refusal: string | null } => {
  const file = path.isAbsolute(input.target)
    ? input.target
    : path.join(input.repoRoot, input.target);
  return {
    file,
    refusal: getOneLearnPathRefusal({
      fileReal: getOneLearnPathReal({ file }),
      repoRootReal: fs.realpathSync(input.repoRoot),
    }),
  };
};
