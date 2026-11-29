import { asInstinctCostLocus } from './asInstinctCostLocus';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = one ask meter that sent the briefs given, plus a turn text of `textChars`
 */
const asAsk = (input: {
  grade?: InstinctAskMeter['grade'];
  briefs: Array<{ path: string; chars: number }>;
  textChars: number;
}): InstinctAskMeter =>
  ({
    grade: input.grade ?? 'metered',
    prefix: { briefs: input.briefs },
    textChars: input.textChars,
  }) as unknown as InstinctAskMeter; // .note = a partial fixture; the transformer reads only these fields

describe('asInstinctCostLocus', () => {
  test('sources sum across asks, rank largest first, and each carries its share', () => {
    const locus = asInstinctCostLocus({
      asks: [
        asAsk({ briefs: [{ path: 'a.md', chars: 600 }], textChars: 100 }),
        asAsk({ briefs: [{ path: 'a.md', chars: 600 }], textChars: 100 }),
      ],
      top: 5,
    });
    expect(locus.rows).toEqual([
      { source: 'a.md', chars: 1200, share: 1200 / 1400 },
      { source: '(the turn text)', chars: 200, share: 200 / 1400 },
    ]);
    expect(locus.rest).toEqual(null);
  });

  test('past `top`, the rest folds into one bucket with its count, chars, and share', () => {
    const locus = asInstinctCostLocus({
      asks: [
        asAsk({
          briefs: [
            { path: 'a.md', chars: 500 },
            { path: 'b.md', chars: 300 },
            { path: 'c.md', chars: 100 },
          ],
          textChars: 100,
        }),
      ],
      top: 2,
    });
    expect(locus.rows.map((row) => row.source)).toEqual(['a.md', 'b.md']);
    expect(locus.rest).toEqual({ sources: 2, chars: 200, share: 0.2 });
  });

  test('a refused ask sent naught, so it adds no chars', () => {
    const locus = asInstinctCostLocus({
      asks: [
        asAsk({
          grade: 'refused',
          briefs: [{ path: 'a.md', chars: 900 }],
          textChars: 900,
        }),
      ],
      top: 5,
    });
    expect(locus.rows).toEqual([]);
    expect(locus.rest).toEqual(null);
  });
});
