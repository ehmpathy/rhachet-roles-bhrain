import { asInstinctAskCacheCause } from './asInstinctAskCacheCause';
import { asInstinctCostTokensShown } from './asInstinctCostTokensShown';
import { asInstinctCostTotals } from './asInstinctCostTotals';
import { INSTINCT_COST_FIGURE as FIGURE } from './INSTINCT_COST_FIGURE';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = the words for each cause of a cache read of naught
 */
const WORDS_OF_CACHE_CAUSE = {
  cold: 'cold: no earlier ask in this trail sent this prefix',
  lapsed: 'lapsed: the last ask that sent this prefix was past the cache reach',
  missed: 'missed: an ask sent this prefix within reach, and still no read',
} as const;

/**
 * .what = the treestruct stdout of `instinct._.cost --of ask`: one ask, what its prompt held, what
 *         it cost, and why its cache hit or missed
 * .why = the finest breadth, where a 0% cache rate is explained before any rollup averages it away
 */
export const asInstinctCostAskStdout = (input: {
  ask: InstinctAskMeter;
  asksBefore: InstinctAskMeter[];
  atShown: string;
}): string => {
  const { ask } = input;
  const totals = asInstinctCostTotals({ asks: [ask] });
  const cause = asInstinctAskCacheCause({
    ask,
    asksBefore: input.asksBefore,
  });
  const entryShown = ask.entry
    ? `${ask.entry.slug} (role ${ask.entry.role}, nudge ${ask.entry.nudge})`
    : '(hand run)';
  const briefs = ask.prefix?.briefs ?? [];
  const cacheShown =
    ask.grade !== 'metered'
      ? `— (${ask.grade})`
      : cause
        ? `0% read (${WORDS_OF_CACHE_CAUSE[cause]})`
        : `${FIGURE.percent({ value: totals.cacheRate })} of input tokens read`;

  return [
    '🦉 so it is',
    '',
    '🫧 instinct._.cost --of ask',
    `   ├─ at: ${input.atShown}`,
    `   ├─ entry: ${entryShown}`,
    `   ├─ brain: ${ask.brain ?? '(unrecorded)'}`,
    `   ├─ grade: ${ask.grade}${ask.defect ? ` (${ask.defect})` : ''}`,
    '   ├─ spend',
    `   │  ├─ cash: ${FIGURE.cash({ value: totals.cash })}`,
    `   │  ├─ tokens: ${asInstinctCostTokensShown({ tokens: totals.tokens })}`,
    `   │  └─ ms: ${ask.ms === null ? '—' : FIGURE.count({ value: ask.ms })}`,
    `   ├─ yield: ${ask.flags === null ? 'no reply read' : `${ask.flags} flag${ask.flags === 1 ? '' : 's'}`}${ask.contradictions ? `; ${ask.contradictions} recorded contradiction${ask.contradictions === 1 ? '' : 's'}` : ''}`,
    ask.grade === 'refused'
      ? '   ├─ prompt (built, never sent)'
      : '   ├─ prompt',
    `   │  ├─ prefix: ${FIGURE.chars({ value: ask.prefix?.chars ?? null })} chars${ask.prefix ? `, sha256 ${ask.prefix.sha256.slice(0, 12)}` : ''}`,
    ...briefs.map(
      (brief) =>
        `   │  │  ${brief === briefs.at(-1) ? '└─' : '├─'} ${brief.path}: ${FIGURE.count({ value: brief.chars })}`,
    ),
    `   │  └─ text: ${FIGURE.chars({ value: ask.textChars })} chars`,
    `   └─ cache: ${cacheShown}`,
    '',
  ].join('\n');
};
