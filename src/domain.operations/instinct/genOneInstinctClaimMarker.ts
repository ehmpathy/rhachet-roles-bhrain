import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/**
 * .what = findsert one claim marker: found → flagged before; absent → written now
 * .why = the check-then-write of the loop guard, as its own unit; the caller holds the marker's
 *        lock around it, so the check and the write cannot interleave with a peer instinct
 * .note = the marker holds the slug of the instinct that spoke first, and the key of the ask that
 *         wrote it; a re-ask under the same key is the same ask retried (its first verdict never
 *         landed), so the claim reads fresh again rather than as a flag the seat ignored
 */
export const genOneInstinctClaimMarker = async (input: {
  marker: string;
  slug: string;

  /**
   * .what = the ask's own key (the daemon's session and read offset, see asInstinctAskKey), or
   *         null for a hand run
   */
  askKey: string | null;
}): Promise<{ isFresh: boolean }> => {
  const line = input.askKey
    ? `${input.slug} ${input.askKey}\n`
    : `${input.slug}\n`;

  // found → flagged before, unless this very ask wrote it
  const found = await fs
    .readFile(input.marker, 'utf8')
    .catch((error: unknown) => {
      if (isErrnoOfCode({ error, code: 'ENOENT' })) return null;
      throw error;
    });
  if (found !== null)
    return { isFresh: input.askKey !== null && found === line };

  // absent → write it
  await fs.mkdir(path.dirname(input.marker), { recursive: true });
  await fs.writeFile(input.marker, line);
  return { isFresh: true };
};
