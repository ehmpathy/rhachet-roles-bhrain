import { constants } from 'node:fs';
import { access } from 'node:fs/promises';
import * as path from 'node:path';

/**
 * .what = whether any dir on PATH holds an executable `rhx`, as a shell finds it
 * .why = the daemon says each verdict via `rhx clone say`; with no `rhx` on PATH, no say lands
 *
 * .note = an `access` refusal of any code is the answer itself: that dir holds no `rhx` the
 *         daemon may run
 */
export const isInstinctDaemonRhxOnPath = async (input: {
  pathEnv: string | null;
}): Promise<boolean> => {
  const dirs = (input.pathEnv ?? '').split(path.delimiter).filter(Boolean);
  const isExecutableByDir = await Promise.all(
    dirs.map((dir) =>
      access(path.join(dir, 'rhx'), constants.X_OK).then(
        () => true,
        () => false,
      ),
    ),
  );
  return isExecutableByDir.some(Boolean);
};
