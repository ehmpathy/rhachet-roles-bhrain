import * as fs from 'node:fs/promises';
import { asInstinctClaimMarkerPath } from './asInstinctClaimMarkerPath';
import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';

/**
 * .what = release the claim markers of concerns whose nudge was never said
 * .why = the marker is burned before the say, so a say that fails would mark a claim flagged that
 *        the seat never heard, and the loop guard would keep it quiet for the rest of the session.
 *        released, the next stop flags it again
 * .note = idempotent: an absent marker is no fault. pass only the concerns this ask marked fresh,
 *         so a marker another ask burned and said is never released
 */
export const delInstinctConcernsFlagged = async (input: {
  repoRoot: string;
  transcriptPath: string;
  concerns: InstinctConcerns['concerns'];
}): Promise<{ released: number }> => {
  await Promise.all(
    input.concerns.map((concern) =>
      fs.rm(
        asInstinctClaimMarkerPath({
          repoRoot: input.repoRoot,
          transcriptPath: input.transcriptPath,
          claim: concern.claim,
        }),
        { force: true },
      ),
    ),
  );
  return { released: input.concerns.length };
};
