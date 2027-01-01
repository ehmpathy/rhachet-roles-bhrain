import { getOneReviewLookLinesCounted } from '@src/domain.operations/review/getOneReviewLookLinesCounted';
import { getOneReviewLookLinesOwed } from '@src/domain.operations/review/getOneReviewLookLinesOwed';

/**
 * the output tokens under which an empty verdict is too small to contain a look
 * .note = the host that missed gave 17 and 19; the lowest host that looked gave 1,106
 *         (F002 — the floor is measured against the runs in `5.1.execution.from_vision.yield.md`)
 */
export const FLOOR_OF_LOOK_OUTPUT_TOKENS = 256;

/**
 * .what = whether one answer shows no look, so its verdict cannot be counted
 * .why = no look, no verdict. a host that does not think answers "0 blockers" in 17 output
 *        tokens, and a tally that counted it approved a lane that never looked
 *
 * .note = lookless ⟺ the verdict is empty, AND fewer look lines than owed, AND output tokens
 *         under the floor
 * .note = an answer that names one blocker or one nitpick has looked, so only an empty
 *         verdict is tested
 * .note = output tokens, never thought tokens: a host that thinks but does not tell reports
 *         thought `null`, so a terse look on it would block a stone that was reviewed well.
 *         output tokens are always reported, and carry the thought
 * .note = a null count is unreported, never low: it cannot prove a lack of look
 * .note = a look line counts by what it says (`getOneReviewLookLinesCounted`): dots, one line
 *         said again, or a bare "ok" are no line
 */
export const isReviewAnswerLookless = (input: {
  output: { look: string[]; blockers: unknown[]; nitpicks: unknown[] };
  tokensOutput: number | null;
  rulesCount: number;
}): boolean => {
  // a verdict that names a concern has looked
  if (input.output.blockers.length > 0) return false;
  if (input.output.nitpicks.length > 0) return false;

  // an unreported count cannot prove a lack of look
  if (input.tokensOutput === null) return false;

  // the look is shown by the lines owed, or by the tokens it took to write
  const linesOwed = getOneReviewLookLinesOwed({
    rulesCount: input.rulesCount,
  });
  const hasLines =
    getOneReviewLookLinesCounted({ look: input.output.look }) >= linesOwed;
  const hasTokens = input.tokensOutput >= FLOOR_OF_LOOK_OUTPUT_TOKENS;
  return !hasLines && !hasTokens;
};
