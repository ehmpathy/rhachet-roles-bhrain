import { compareStrings } from '@src/utils/compareStrings';

import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = where the input mass sat: each brief's chars summed over the asks that sent it, and the
 *         turn's text, each with its share, largest first
 * .why = an input size with no address cannot be pruned; the locus names the brief to cut
 *        (rule.require.report-both-cost-levers-with-trend-and-locus)
 *
 * .note = only asks that reached a brain count: a refused ask sent naught
 */
export const asInstinctCostLocus = (input: {
  asks: InstinctAskMeter[];
  top: number;
}): {
  rows: Array<{ source: string; chars: number; share: number }>;
  rest: { sources: number; chars: number; share: number } | null;
} => {
  const sent = input.asks.filter((ask) => ask.grade !== 'refused');
  const bySource = sent.reduce((sums, ask) => {
    const briefs = (ask.prefix?.briefs ?? []).map(
      (brief) => [brief.path, brief.chars] as const,
    );
    const text = ['(the turn text)', ask.textChars ?? 0] as const;
    return [...briefs, text].reduce(
      (inner, [source, chars]) =>
        new Map(inner).set(source, (inner.get(source) ?? 0) + chars),
      sums,
    );
  }, new Map<string, number>());
  const total = [...bySource.values()].reduce((sum, chars) => sum + chars, 0);
  const ranked = [...bySource.entries()]
    .map(([source, chars]) => ({
      source,
      chars,
      share: total > 0 ? chars / total : 0,
    }))
    .sort((a, b) => b.chars - a.chars || compareStrings(a.source, b.source));
  const rest = ranked.slice(input.top);
  return {
    rows: ranked.slice(0, input.top),
    rest:
      rest.length > 0
        ? {
            sources: rest.length,
            chars: rest.reduce((sum, row) => sum + row.chars, 0),
            share: rest.reduce((sum, row) => sum + row.share, 0),
          }
        : null,
  };
};
