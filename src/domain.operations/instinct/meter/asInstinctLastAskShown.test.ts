import { given, then, when } from 'test-fns';

import { asInstinctLastAskOfSlug } from './asInstinctLastAskOfSlug';
import { asInstinctLastAskShown } from './asInstinctLastAskShown';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = a meter with only the fields these transformers read set; the rest null
 */
const genMeter = (input: {
  slug: string;
  on: string;
  grade: InstinctAskMeter['grade'];
  flags: number | null;
  fault: InstinctAskMeter['fault'];
}): InstinctAskMeter =>
  ({
    dir: `/tmp/${input.on}`,
    mintedAt: `${input.on}T00:00:00.000Z`,
    on: input.on,
    grade: input.grade,
    entry: { slug: input.slug },
    brain: null,
    prefix: null,
    textChars: null,
    tokens: null,
    cost: null,
    ms: null,
    flags: input.flags,
    contradictions: null,
    defect: null,
    fault: input.fault,
  }) as unknown as InstinctAskMeter; // .note = entry is a partial fixture; only slug is read

const METERS = [
  genMeter({
    slug: 'a',
    on: '2026-11-20',
    grade: 'metered',
    flags: 2,
    fault: null,
  }),
  genMeter({
    slug: 'b',
    on: '2026-11-21',
    grade: 'refused',
    flags: null,
    fault: null,
  }),
  genMeter({
    slug: 'a',
    on: '2026-11-22',
    grade: 'unknown',
    flags: null,
    fault: {
      class: 'ConstraintError',
      headline: 'the instinct brain is not registered',
      hint: null,
    },
  }),
];

describe('asInstinctLastAskOfSlug', () => {
  given('[case1] a trail with two asks of one slug', () => {
    when('[t0] the last ask of the slug is read', () => {
      then('it returns the newest', () => {
        expect(
          asInstinctLastAskOfSlug({ meters: METERS, slug: 'a' })?.on,
        ).toEqual('2026-11-22');
      });
    });
  });
  given('[case2] a slug that never asked', () => {
    when('[t0] the last ask of the slug is read', () => {
      then('it returns null', () => {
        expect(
          asInstinctLastAskOfSlug({ meters: METERS, slug: 'z' }),
        ).toBeNull();
      });
    });
  });
});

describe('asInstinctLastAskShown', () => {
  const TEST_CASES = [
    { description: 'no ask', last: null, expect: 'none yet' },
    {
      description: 'a faulted ask',
      last: METERS[2]!,
      expect:
        '2026-11-22, 💥 faulted: ConstraintError: the instinct brain is not registered',
    },
    {
      description: 'a skipped ask',
      last: METERS[1]!,
      expect: '2026-11-21, skipped',
    },
    {
      description: 'a flagged ask',
      last: METERS[0]!,
      expect: '2026-11-20, 2 flags',
    },
  ];
  TEST_CASES.map((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the last ask is shown', () => {
        then('it shows the ask in one line', () => {
          expect(asInstinctLastAskShown({ last: thisCase.last })).toEqual(
            thisCase.expect,
          );
        });
      });
    }),
  );
});
