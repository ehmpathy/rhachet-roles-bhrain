import { createHash } from 'node:crypto';
import * as path from 'node:path';

/**
 * .what = where the marker of one flagged claim lives: one dir per session, one file per claim
 * .why = a claim flagged once in a session is never flagged again (the loop guard): a soft nudge
 *        opens a turn, that turn's stop wakes the instinct, and without the marker the same
 *        claim would be flagged turn after turn
 *
 * .note = the session is the transcript path, since claude code writes one transcript per
 *         session; both keys are hashed, so a claim's quotes and slashes never reach a path
 * .note = the claim is keyed on its trimmed, lowercased text, so a requote that differs only in
 *         case or edge space reads as the same claim
 */
export const asInstinctClaimMarkerPath = (input: {
  repoRoot: string;
  transcriptPath: string;
  claim: string;
}): string => {
  const asKey = (text: string): string =>
    createHash('sha256').update(text).digest('hex').slice(0, 16);
  return path.join(
    input.repoRoot,
    '.meter',
    'instinct.of.flagged',
    asKey(input.transcriptPath),
    asKey(input.claim.trim().toLowerCase()),
  );
};
