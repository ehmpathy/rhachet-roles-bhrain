import { INSTINCT_COST_FIGURE as FIGURE } from './INSTINCT_COST_FIGURE';

/**
 * .what = the four token counts of a spend, as one line of words
 * .why = the tree and the ask breadth each show it; one render keeps the label and the order the
 *        same in both (rule.forbid.duplicate-format-tree-operations)
 */
export const asInstinctCostTokensShown = (input: {
  tokens: {
    input: number;
    cacheRead: number;
    cacheWrite: number;
    output: number;
  };
}): string =>
  [
    `input ${FIGURE.count({ value: input.tokens.input })}`,
    `cache read ${FIGURE.count({ value: input.tokens.cacheRead })}`,
    `cache write ${FIGURE.count({ value: input.tokens.cacheWrite })}`,
    `output ${FIGURE.count({ value: input.tokens.output })}`,
  ].join(' · ');
