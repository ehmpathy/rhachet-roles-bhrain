import { given, then, when } from 'test-fns';

import { asReflectionsWeighed } from './asReflectionsWeighed';
import type { Reflection } from './Reflection';

const asReflection = (input: {
  slug: string;
  stalls: number;
  depthTurns: number[];
}): Reflection => ({
  slug: input.slug,
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: input.stalls,
  depths: input.depthTurns.map((turn, index) => ({
    n: index + 1,
    why: `why ${index + 1}`,
    skepticized: `against ${index + 1}`,
    turn,
    at: '2026-11-27',
  })),
  wides: [],
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'no record in the turn: stalls rise by one',
    given: {
      reflections: [asReflection({ slug: 'a', stalls: 1, depthTurns: [0] })],
      turn: 3,
    },
    expect: { stalls: [2] },
  },
  {
    description: 'a record in the turn: stalls reset to zero',
    given: {
      reflections: [asReflection({ slug: 'a', stalls: 2, depthTurns: [3] })],
      turn: 3,
    },
    expect: { stalls: [0] },
  },
  {
    description: 'each reflection is weighed apart',
    given: {
      reflections: [
        asReflection({ slug: 'a', stalls: 2, depthTurns: [3] }),
        asReflection({ slug: 'b', stalls: 2, depthTurns: [1] }),
      ],
      turn: 3,
    },
    expect: { stalls: [0, 3] },
  },
  {
    description: 'no reflections: an empty list',
    given: { reflections: [] as Reflection[], turn: 3 },
    expect: { stalls: [] },
  },
];

describe('asReflectionsWeighed', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asReflectionsWeighed(thisCase.given);
      expect(output.map((reflection) => reflection.stalls)).toEqual(
        thisCase.expect.stalls,
      );
    }),
  );

  given('[case1] a reflection with one stall', () => {
    const input = asReflection({ slug: 'a', stalls: 1, depthTurns: [0] });

    when('[t0] it is weighed on a turn with no record', () => {
      then('the input is not mutated and other fields carry over', () => {
        const output = asReflectionsWeighed({ reflections: [input], turn: 9 });
        expect(input.stalls).toEqual(1);
        expect(output[0]).toEqual({ ...input, stalls: 2 });
      });
    });
  });
});
