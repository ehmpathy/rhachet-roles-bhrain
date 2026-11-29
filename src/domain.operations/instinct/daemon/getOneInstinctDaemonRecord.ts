import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import { readFile } from 'node:fs/promises';

/**
 * .what = one daemon record from disk: the parsed value, null where absent, or torn where it
 *         will not parse
 * .why = a crash mid-write can leave a record that will not parse (axis K); the caller skips it
 *        with one log line, and the next upsert rewrites it whole, so a torn file never halts a tick
 *
 * .note = a read fault other than absence is a defect, and is thrown
 */
export const getOneInstinctDaemonRecord = async <T>(input: {
  path: string;
}): Promise<{ record: T | null; torn: boolean }> => {
  const text = await readFile(input.path, 'utf-8').catch((error: unknown) => {
    if (isErrnoOfCode({ error, code: 'ENOENT' })) return null;
    throw error;
  });
  if (text === null) return { record: null, torn: false };
  // the record is this package's own write, typed by its caller; `JSON.parse` yields `any`
  try {
    const record: T = JSON.parse(text);
    return { record, torn: false };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return { record: null, torn: true };
  }
};
