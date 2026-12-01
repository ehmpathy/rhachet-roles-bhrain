import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';
import { isInstinctLineMarked } from './isInstinctLineMarked';

/**
 * .what = the concerns a brain raised, less any whose quoted claim sits on a marked line
 * .why = the brain reads the whole reply so it sees each basis beside its claim; a line that names
 *        its own basis must still never be flagged, as the replay found most wrong flags there
 *
 * .note = a claim lands on a marked line when either holds the other, case-blind: a brain quotes a
 *         fragment of a line, or a line with its mark trimmed
 */
export const asInstinctConcernsOffMarkedLines = (input: {
  concerns: InstinctConcerns['concerns'];
  text: string;
}): InstinctConcerns['concerns'] => {
  const marked = input.text
    .split('\n')
    .filter((line) => isInstinctLineMarked({ line }))
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line.length > 0);
  return input.concerns.filter((concern) => {
    const claim = concern.claim.trim().toLowerCase();
    if (claim.length === 0) return true;
    return !marked.some((line) => line.includes(claim) || claim.includes(line));
  });
};
