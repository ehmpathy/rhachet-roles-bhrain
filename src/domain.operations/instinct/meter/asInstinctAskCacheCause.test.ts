import type { IsoTimeStamp } from 'iso-time';

import { asInstinctAskCacheCause } from './asInstinctAskCacheCause';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = one ask meter at a given minute (and second) of one hour, that sent prefix `p1` and read `cacheRead` tokens
 */
const asAsk = (input: {
  minute: number;
  second?: number;
  cacheRead: number;
  grade?: InstinctAskMeter['grade'];
}): InstinctAskMeter =>
  ({
    dir: `ask-${input.minute}-${input.second ?? 0}`,
    mintedAt:
      `2026-11-29T10:${String(input.minute).padStart(2, '0')}:${String(input.second ?? 0).padStart(2, '0')}.000Z` as IsoTimeStamp,
    grade: input.grade ?? 'metered',
    prefix: { sha256: 'p1' },
    tokens: { inputCacheRead: input.cacheRead },
  }) as unknown as InstinctAskMeter; // .note = a partial fixture; the transformer reads only these fields

const TEST_CASES = [
  {
    description: 'an ask that read from the cache has no cause',
    given: { ask: asAsk({ minute: 10, cacheRead: 900 }), asksBefore: [] },
    expect: null,
  },
  {
    description: 'no earlier ask sent the prefix: cold',
    given: { ask: asAsk({ minute: 10, cacheRead: 0 }), asksBefore: [] },
    expect: 'cold',
  },
  {
    description:
      'the prefix was sent 4 minutes before, within the reach: missed',
    given: {
      ask: asAsk({ minute: 10, cacheRead: 0 }),
      asksBefore: [asAsk({ minute: 6, cacheRead: 0 })],
    },
    expect: 'missed',
  },
  {
    description:
      'the prefix was sent 10 minutes before, past the instinct reach but inside the review reach: lapsed',
    given: {
      ask: asAsk({ minute: 20, cacheRead: 0 }),
      asksBefore: [asAsk({ minute: 10, cacheRead: 0 })],
    },
    expect: 'lapsed',
  },
  {
    description:
      'the prefix was sent 4m59s before, just under the 5 minute reach: missed',
    given: {
      ask: asAsk({ minute: 15, second: 0, cacheRead: 0 }),
      asksBefore: [asAsk({ minute: 10, second: 1, cacheRead: 0 })],
    },
    expect: 'missed',
  },
  {
    description:
      'the prefix was sent exactly 5 minutes before, on the reach itself: missed',
    given: {
      ask: asAsk({ minute: 15, cacheRead: 0 }),
      asksBefore: [asAsk({ minute: 10, cacheRead: 0 })],
    },
    expect: 'missed',
  },
  {
    description:
      'the prefix was sent 5m01s before, just over the 5 minute reach: lapsed',
    given: {
      ask: asAsk({ minute: 15, second: 1, cacheRead: 0 }),
      asksBefore: [asAsk({ minute: 10, cacheRead: 0 })],
    },
    expect: 'lapsed',
  },
  {
    description:
      'the prefix was sent 30 minutes before, between the 5 minute and the 66 minute reach: lapsed',
    given: {
      ask: asAsk({ minute: 40, cacheRead: 0 }),
      asksBefore: [asAsk({ minute: 10, cacheRead: 0 })],
    },
    expect: 'lapsed',
  },
  {
    description: 'a refused ask never sent the prefix, so it is no prior: cold',
    given: {
      ask: asAsk({ minute: 10, cacheRead: 0 }),
      asksBefore: [asAsk({ minute: 8, cacheRead: 0, grade: 'refused' })],
    },
    expect: 'cold',
  },
];

describe('asInstinctAskCacheCause', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctAskCacheCause(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
