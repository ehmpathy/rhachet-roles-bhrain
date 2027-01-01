/**
 * the most look lines any lane owes, however large its rubric
 * .note = a host that groups small rules must not turn a good review into a malfunction
 * .note = measured on the stored runs of the 25-rule clean target: of 20 empty-verdict first
 *         answers, 17 wrote two specific look lines and none wrote three, so a cap of 3 read
 *         20 of 20 as lookless. the lines of no look (dots, one word, empty, a prompt echo) count
 *         0, so a cap of 2 still parts them
 */
export const CEILING_OF_LOOK_LINES_OWED = 2;

/**
 * .what = the look lines a lane owes: one per rule, at most two
 * .why = a one-rule lane owes one line; a rubric of 147 files never owes 147
 */
export const getOneReviewLookLinesOwed = (input: {
  rulesCount: number;
}): number => Math.min(input.rulesCount, CEILING_OF_LOOK_LINES_OWED);
