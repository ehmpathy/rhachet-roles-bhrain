import { isErrorOfAbsence } from '@src/utils/fs/isErrorOfAbsence';

import * as fs from 'node:fs/promises';

/**
 * .what = the entry names of a dir, or [] where the dir is not there
 * .why = an absent dir is a first run, never a fault; every other fault (a denial, a file at the
 *        path) rethrows untouched, so a caller may wrap it in its own class (rule.forbid.failhide)
 */
export const getAllNamesOfDirOrEmpty = async (input: {
  dir: string;
}): Promise<string[]> => {
  try {
    return await fs.readdir(input.dir);
  } catch (error) {
    if (isErrorOfAbsence({ error })) return [];
    throw error;
  }
};
