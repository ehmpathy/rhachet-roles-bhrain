import { isErrorOfAbsence } from '@src/utils/fs/isErrorOfAbsence';

import * as fs from 'node:fs/promises';

/**
 * .what = the byte size of a file, or null where the file is not there
 * .why = a status read reports a moved or pruned file as absent, never as a fault; every other
 *        fault (a denial, a dir at the path) rethrows untouched (rule.forbid.failhide)
 */
export const getOneFileSizeOrNull = async (input: {
  path: string;
}): Promise<number | null> => {
  try {
    return (await fs.stat(input.path)).size;
  } catch (error) {
    if (isErrorOfAbsence({ error })) return null;
    throw error;
  }
};
