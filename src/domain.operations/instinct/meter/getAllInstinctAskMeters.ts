import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctAskDirsOrdered } from './asInstinctAskDirsOrdered';
import { getOneInstinctAskMeter } from './getOneInstinctAskMeter';
import type { InstinctAskMeter } from './InstinctAskMeter';
import { DIR_OF_INSTINCT_LOGS } from './InstinctAskRecord';

/**
 * .what = every ask in a tree's trail, metered, oldest first
 * .why = the tree breadth maps over this; an absent trail is a tree that never asked, never a fault
 *
 * .note = the dir name leads with its mint stamp, so a name sort is the clock order
 */
export const getAllInstinctAskMeters = async (input: {
  repoRoot: string;
}): Promise<InstinctAskMeter[]> => {
  const root = path.join(input.repoRoot, DIR_OF_INSTINCT_LOGS);
  const names = await fs.readdir(root).catch((error: unknown) => {
    if (isErrnoOfCode({ error, code: 'ENOENT' })) return [];
    throw error;
  });
  const dirs = asInstinctAskDirsOrdered({ names, root });
  return Promise.all(dirs.map((dir) => getOneInstinctAskMeter({ dir })));
};
