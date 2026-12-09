import { mkdir, rename, writeFile } from 'fs/promises';
import { dirname } from 'path';

import { asStopHoldStatePath } from './getStopHoldState';

/**
 * .what = write the stop hold count of a repo
 * .why = each held stop adds one; a human prompt resets it to zero, so a new turn starts clean
 *
 * .note = the write lands by rename, so a stop check that reads in the same instant sees the
 *         prior count or the new one, never a torn file
 */
export const setStopHoldState = async (input: {
  repoRoot: string;
  holds: number;
}): Promise<{ holds: number }> => {
  const path = asStopHoldStatePath({ repoRoot: input.repoRoot });
  await mkdir(dirname(path), { recursive: true });
  const pathTemp = `${path}.${process.pid}.tmp`;
  await writeFile(pathTemp, JSON.stringify({ holds: input.holds }), 'utf-8');
  await rename(pathTemp, path);
  return { holds: input.holds };
};
