import {
  asInstinctCostTotals,
  type InstinctCostTotals,
} from './asInstinctCostTotals';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = the axes a set of asks rolls up by
 * .why = a closed set, so one instinct that costs much and flags little shows as a row
 */
export type InstinctCostAxis = 'on' | 'slug' | 'nudge' | 'role' | 'brain';

/**
 * .what = the key of one ask on one axis; a hand run names no entry, so it reads `(hand run)`
 */
const asKeyOfAsk = (input: {
  ask: InstinctAskMeter;
  axis: InstinctCostAxis;
}): string => {
  if (input.axis === 'on') return input.ask.on;
  if (input.axis === 'brain') return input.ask.brain ?? '(unrecorded)';
  return input.ask.entry?.[input.axis] ?? '(hand run)';
};

/**
 * .what = the totals of each bucket of one axis, sorted by its key
 * .why = the trend is the `on` axis, and each rollup is another axis; one law for all, since each
 *        bucket's figures come from the same `asInstinctCostTotals`
 */
export const asInstinctCostBuckets = (input: {
  asks: InstinctAskMeter[];
  axis: InstinctCostAxis;
}): Array<{ key: string; totals: InstinctCostTotals }> => {
  const keys = [
    ...new Set(input.asks.map((ask) => asKeyOfAsk({ ask, axis: input.axis }))),
  ].sort();
  return keys.map((key) => ({
    key,
    totals: asInstinctCostTotals({
      asks: input.asks.filter(
        (ask) => asKeyOfAsk({ ask, axis: input.axis }) === key,
      ),
    }),
  }));
};
