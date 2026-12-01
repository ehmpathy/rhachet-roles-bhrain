import { isErrorOfAbsence } from '@src/utils/fs/isErrorOfAbsence';

import { readFile } from 'node:fs/promises';

/**
 * .what = the daemon log's text, or empty where no daemon has run
 * .why = an absent log is a daemon that never ran; any other read fault is a defect, and surfaces
 */
export const getOneInstinctDaemonLogText = async (input: {
  path: string;
}): Promise<string> =>
  readFile(input.path, 'utf-8').catch((error: unknown) => {
    if (isErrorOfAbsence({ error })) return '';
    throw error;
  });
