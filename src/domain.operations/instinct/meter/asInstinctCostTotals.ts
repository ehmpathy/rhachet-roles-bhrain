import { asIsoPrice, type IsoPriceWords, priceSum } from 'iso-price';

import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = both levers of a set of asks: spend (tokens, cash, ms) and yield (flags per ask), plus
 *         the two figures each lever moves on (input chars per ask, cache rate)
 * .why = one law for every breadth and every bucket: the tree, a day of its trend, and a row of
 *        a rollup each call this, so no two can disagree on a figure
 *        (rule.require.report-both-cost-levers-with-trend-and-locus)
 */
export interface InstinctCostTotals {
  asks: number;
  metered: number;
  refused: number;
  unknown: number;

  /**
   * .what = the measured spend; null where no ask accounted for its own (all unknown, or none)
   */
  cash: IsoPriceWords | null;
  ms: number;
  tokens: {
    input: number;
    cacheRead: number;
    cacheWrite: number;
    output: number;
  };

  /**
   * .what = the share of input tokens read from the cache, or null where none was metered
   */
  cacheRate: number | null;

  /**
   * .what = the mean chars an ask sent the brain (prefix + text), or null where none was sent
   */
  inputCharsPerAsk: number | null;

  /**
   * .what = the concerns the brain returned, and per answered ask
   */
  flags: number;
  flagsPerAsk: number | null;

  /**
   * .what = the recorded contradictions that asks the prefilter skipped still raised
   */
  contradictions: number;
}

/**
 * .what = the totals of a set of asks
 *
 * .note = the absent/zero law of review's meter: no accounted ask → cash null, never `$0.00`;
 *         accounted but all refused → `$0`, since a refusal never reached a brain
 */
export const asInstinctCostTotals = (input: {
  asks: InstinctAskMeter[];
}): InstinctCostTotals => {
  const metered = input.asks.filter((ask) => ask.grade === 'metered');
  const refused = input.asks.filter((ask) => ask.grade === 'refused');
  const sent = input.asks.filter(
    (ask) => ask.grade !== 'refused' && ask.prefix && ask.textChars !== null,
  );
  const answered = input.asks.filter((ask) => ask.flags !== null);

  // the spend
  const costs = metered.flatMap((ask) => (ask.cost ? [ask.cost] : []));
  const cash: IsoPriceWords | null =
    costs.length > 0
      ? priceSum(...costs)
      : refused.length > 0 && metered.length === 0
        ? asIsoPrice('$0')
        : null;
  const tokens = metered.reduce(
    (sum, ask) => ({
      input: sum.input + (ask.tokens?.input ?? 0),
      cacheRead: sum.cacheRead + (ask.tokens?.inputCacheRead ?? 0),
      cacheWrite: sum.cacheWrite + (ask.tokens?.inputCacheCreation ?? 0),
      output: sum.output + (ask.tokens?.output ?? 0),
    }),
    { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 },
  );
  const inputTotal = tokens.input + tokens.cacheRead + tokens.cacheWrite;

  // the yield
  const flags = answered.reduce((sum, ask) => sum + (ask.flags ?? 0), 0);

  return {
    asks: input.asks.length,
    metered: metered.length,
    refused: refused.length,
    unknown: input.asks.length - metered.length - refused.length,
    cash,
    ms: metered.reduce((sum, ask) => sum + (ask.ms ?? 0), 0),
    tokens,
    cacheRate: inputTotal > 0 ? tokens.cacheRead / inputTotal : null,
    inputCharsPerAsk:
      sent.length > 0
        ? sent.reduce(
            (sum, ask) => sum + (ask.prefix?.chars ?? 0) + (ask.textChars ?? 0),
            0,
          ) / sent.length
        : null,
    flags,
    flagsPerAsk: answered.length > 0 ? flags / answered.length : null,
    contradictions: refused.reduce(
      (sum, ask) => sum + (ask.contradictions ?? 0),
      0,
    ),
  };
};
