import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import { promises as fs } from 'node:fs';
import * as path from 'node:path';

/**
 * .what = findsert `.meter/.gitignore` with `*`, so the toggle state and the claim markers never
 *         show as untracked files
 * .why = a consumer repo may hold no `.meter/.gitignore` of its own; an extant one is kept as is,
 *        since a human may have chosen its lines
 */
export const genMeterDirIgnored = async (input: {
  repoRoot: string;
}): Promise<{ pathShown: string; created: boolean }> => {
  const pathShown = '.meter/.gitignore';
  const pathFull = path.join(input.repoRoot, pathShown);
  await fs.mkdir(path.dirname(pathFull), { recursive: true });
  try {
    await fs.writeFile(pathFull, '*\n', { flag: 'wx' });
    return { pathShown, created: true };
  } catch (error) {
    if (!isErrnoOfCode({ error, code: 'EEXIST' })) throw error;
    return { pathShown, created: false };
  }
};
