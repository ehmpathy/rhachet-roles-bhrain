import { asIsoPriceHuman, type IsoPriceWords } from 'iso-price';

import type { InstinctCostTotals } from './asInstinctCostTotals';

/**
 * .what = the one render of each figure the instinct meter shows
 * .why = the tree, the ask, the trend, and each rollup row show the same figures; one render each
 *        keeps `56%` in one branch from reading `0.56` in the next
 *        (rule.require.single-source-of-truth-for-render)
 *
 * .note = an absent figure renders `—`, never `0`: an unmeasured cost is not a free one
 */
export const INSTINCT_COST_FIGURE = {
  count: (input: { value: number }): string =>
    input.value.toLocaleString('en-US'),
  cash: (input: { value: IsoPriceWords | null }): string =>
    input.value === null ? '—' : asIsoPriceHuman(input.value),
  percent: (input: { value: number | null }): string =>
    input.value === null ? '—' : `${Math.round(input.value * 100)}%`,
  mean: (input: { value: number | null }): string =>
    input.value === null ? '—' : input.value.toFixed(2),
  chars: (input: { value: number | null }): string =>
    input.value === null
      ? '—'
      : Math.round(input.value).toLocaleString('en-US'),

  /**
   * .what = one bucket's figures on one line: both levers, so a row never shows only one
   */
  row: (input: { totals: InstinctCostTotals }): string => {
    const { totals } = input;
    return [
      `${totals.asks} ask${totals.asks === 1 ? '' : 's'}`,
      INSTINCT_COST_FIGURE.cash({ value: totals.cash }),
      `${INSTINCT_COST_FIGURE.chars({ value: totals.inputCharsPerAsk })} chars an ask`,
      `${INSTINCT_COST_FIGURE.percent({ value: totals.cacheRate })} cache`,
      `${INSTINCT_COST_FIGURE.mean({ value: totals.flagsPerAsk })} flags an ask`,
    ].join(' · ');
  },
} as const;
