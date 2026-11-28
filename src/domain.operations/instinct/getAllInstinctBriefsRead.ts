import { MalfunctionError } from 'helpful-errors';

import { isFileUnreadableFault } from '@src/infra/fs/isFileUnreadableFault';

import * as fs from 'node:fs/promises';

/**
 * .what = read each brief file once, in the order given, as `{ path, content }`
 * .why = the briefs ride as the cached system prefix, so the order and the bytes must be stable;
 *        one named read keeps the orchestrator a list of named steps
 * .note = the glob just found each file, so one the os will not read (gone, denied) is a fault
 *         in the run, never an empty prefix; it is named with its path and a hint. any other
 *         fault is a defect, thrown as is
 */
export const getAllInstinctBriefsRead = async (input: {
  files: string[];
}): Promise<{ path: string; content: string }[]> =>
  Promise.all(
    input.files.map(async (file) => {
      const content = await fs
        .readFile(file, 'utf-8')
        .catch((error: unknown) => {
          if (!isFileUnreadableFault({ error })) throw error;
          throw new MalfunctionError('instinct: a brief could not be read', {
            path: file,
            fault: String(error),
            hint: 'the glob found it a moment before; rerun, and if it persists check its path and mode',
          });
        });
      return { path: file, content };
    }),
  );
