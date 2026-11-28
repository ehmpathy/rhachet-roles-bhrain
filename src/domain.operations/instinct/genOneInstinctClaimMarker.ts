import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/**
 * .what = findsert one claim marker: found → flagged before; absent → written now
 * .why = the check-then-write of the loop guard, as its own unit; the caller holds the marker's
 *        lock around it, so the check and the write cannot interleave with a peer instinct
 * .note = the marker holds the slug of the instinct that spoke first
 */
export const genOneInstinctClaimMarker = async (input: {
  marker: string;
  slug: string;
}): Promise<{ isFresh: boolean }> => {
  // found → flagged before
  const isFlaggedBefore = await fs
    .stat(input.marker)
    .then(() => true)
    .catch((error: unknown) => {
      if (isErrnoOfCode({ error, code: 'ENOENT' })) return false;
      throw error;
    });
  if (isFlaggedBefore) return { isFresh: false };

  // absent → write it
  await fs.mkdir(path.dirname(input.marker), { recursive: true });
  await fs.writeFile(input.marker, `${input.slug}\n`);
  return { isFresh: true };
};
