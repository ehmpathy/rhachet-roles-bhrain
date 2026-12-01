import { asInstinctCostTotals } from './asInstinctCostTotals';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = one ask meter of the grade given; a metered ask carries a cost and tokens
 */
const asAsk = (input: {
  grade: InstinctAskMeter['grade'];
  flags?: number | null;
  contradictions?: number | null;
}): InstinctAskMeter =>
  ({
    grade: input.grade,
    prefix: input.grade === 'refused' ? null : { chars: 1000, briefs: [] },
    textChars: input.grade === 'refused' ? null : 200,
    cost: input.grade === 'metered' ? '$0.01' : null,
    ms: input.grade === 'metered' ? 500 : null,
    tokens:
      input.grade === 'metered'
        ? { input: 100, inputCacheRead: 300, inputCacheCreation: 0, output: 10 }
        : null,
    flags: input.flags ?? null,
    contradictions: input.contradictions ?? null,
  }) as unknown as InstinctAskMeter; // .note = a partial fixture; the transformer reads only these fields

const TEST_CASES = [
  {
    description: 'no asks: every figure that needs an ask is null, never zero',
    given: { asks: [] },
    expect: {
      asks: 0,
      cash: null,
      cacheRate: null,
      inputCharsPerAsk: null,
      flagsPerAsk: null,
    },
  },
  {
    description:
      'every ask refused: cash is a true $0, since none reached a brain',
    given: {
      asks: [
        asAsk({ grade: 'refused', contradictions: 2 }),
        asAsk({ grade: 'refused', contradictions: 1 }),
      ],
    },
    expect: {
      refused: 2,
      cash: 'USD 0.00',
      cacheRate: null,
      inputCharsPerAsk: null,
      contradictions: 3,
    },
  },
  {
    description: 'every ask unknown: cash is null, neither a figure nor zero',
    given: { asks: [asAsk({ grade: 'unknown' })] },
    expect: { unknown: 1, cash: null, cacheRate: null, inputCharsPerAsk: 1200 },
  },
  {
    description:
      'two metered asks: cash sums, the cache rate reads cacheRead of all input',
    given: {
      asks: [
        asAsk({ grade: 'metered', flags: 1 }),
        asAsk({ grade: 'metered', flags: 0 }),
      ],
    },
    expect: {
      metered: 2,
      cash: 'USD 0.02',
      cacheRate: 0.75,
      inputCharsPerAsk: 1200,
      flags: 1,
      flagsPerAsk: 0.5,
    },
  },
];

describe('asInstinctCostTotals', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctCostTotals(thisCase.given)).toMatchObject(
        thisCase.expect,
      );
    }),
  );
});
