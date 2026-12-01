import { createHash } from 'node:crypto';
import * as fs from 'node:fs/promises';
import { isErrnoOfCode } from './isErrnoOfCode';

/**
 * .what = the sha256 hex of a file's bytes, or null when the file is absent
 * .why = a record proves it still holds by a hash compare: a file gone and a file changed are
 *        both told apart from a file that holds, with no read of its sense
 */
export const getOneSha256OfFileOrNull = async (input: {
  path: string;
}): Promise<string | null> => {
  const bytes = await fs.readFile(input.path).catch((error: unknown) => {
    if (isErrnoOfCode({ error, code: 'ENOENT' })) return null;
    throw error;
  });
  if (bytes === null) return null;
  return createHash('sha256').update(bytes).digest('hex');
};
