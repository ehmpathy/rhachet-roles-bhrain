import { asInstinctCostBuckets } from './asInstinctCostBuckets';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = one refused ask on the day and entry given
 */
const asAsk = (input: {
  on: string;
  slug: string | null;
  brain: string | null;
}): InstinctAskMeter =>
  ({
    on: input.on,
    brain: input.brain,
    entry: input.slug
      ? { on: input.on, slug: input.slug, nudge: 'n', role: 'skeptic' }
      : null,
    grade: 'refused',
    prefix: null,
    textChars: null,
    cost: null,
    ms: null,
    tokens: null,
    flags: null,
    contradictions: null,
  }) as unknown as InstinctAskMeter; // .note = a partial fixture; the buckets read only these fields

const ASKS = [
  asAsk({ on: '2026-11-29', slug: 'b', brain: 'x' }),
  asAsk({ on: '2026-11-28', slug: 'a', brain: null }),
  asAsk({ on: '2026-11-29', slug: null, brain: 'x' }),
];

describe('asInstinctCostBuckets', () => {
  test('the on axis buckets by day, sorted by key', () => {
    const buckets = asInstinctCostBuckets({ asks: ASKS, axis: 'on' });
    expect(buckets.map((b) => [b.key, b.totals.asks])).toEqual([
      ['2026-11-28', 1],
      ['2026-11-29', 2],
    ]);
  });

  test('an entry axis names a hand run `(hand run)`', () => {
    const buckets = asInstinctCostBuckets({ asks: ASKS, axis: 'slug' });
    expect(buckets.map((b) => b.key)).toEqual(['(hand run)', 'a', 'b']);
  });

  test('the brain axis names an absent brain `(unrecorded)`', () => {
    const buckets = asInstinctCostBuckets({ asks: ASKS, axis: 'brain' });
    expect(buckets.map((b) => [b.key, b.totals.asks])).toEqual([
      ['(unrecorded)', 1],
      ['x', 2],
    ]);
  });

  test('no asks is no buckets', () => {
    expect(asInstinctCostBuckets({ asks: [], axis: 'on' })).toEqual([]);
  });
});
