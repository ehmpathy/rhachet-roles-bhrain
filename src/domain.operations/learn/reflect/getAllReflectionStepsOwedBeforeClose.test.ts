import { getAllReflectionStepsOwedBeforeClose } from './getAllReflectionStepsOwedBeforeClose';
import type { Reflection, ReflectionDepth, ReflectionWide } from './Reflection';

const asDepths = (count: number): ReflectionDepth[] =>
  Array.from({ length: count }, (_, index) => ({
    n: index + 1,
    why: `why ${index + 1}`,
    skepticized: `against ${index + 1}`,
    turn: index,
    at: '2026-11-27',
  }));

const asWides = (input: { solid: number; fluid: number }): ReflectionWide[] =>
  [
    ...Array.from({ length: input.solid }, () => 'solid' as const),
    ...Array.from({ length: input.fluid }, () => 'fluid' as const),
  ].map((kind, index) => ({
    k: index + 1,
    fix: `fix ${index + 1}`,
    kind,
    owner: 'learner',
    turn: index,
    at: '2026-11-27',
  }));

const asReflection = (input: {
  depths: ReflectionDepth[];
  wides: ReflectionWide[];
}): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: input.depths,
  wides: input.wides,
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'a blank reflection owes depths and wides, not a solid note',
    given: { depths: asDepths(0), wides: asWides({ solid: 0, fluid: 0 }) },
    expect: { output: ['depths 1..7', 'wides 1..7'] },
  },
  {
    description: 'depths short, wides whole with enough solid: only depths',
    given: { depths: asDepths(4), wides: asWides({ solid: 4, fluid: 3 }) },
    expect: { output: ['depths 5..7'] },
  },
  {
    description: 'depths whole, wides short: only wides, from the next one',
    given: { depths: asDepths(7), wides: asWides({ solid: 1, fluid: 2 }) },
    expect: { output: ['wides 4..7'] },
  },
  {
    description: 'depths and wides whole, solid under the floor: a solid note',
    given: { depths: asDepths(7), wides: asWides({ solid: 3, fluid: 4 }) },
    expect: { output: ['solid fixes: 3 of the 4 needed'] },
  },
  {
    description: 'a whole reflection owes naught',
    given: { depths: asDepths(7), wides: asWides({ solid: 4, fluid: 3 }) },
    expect: { output: [] },
  },
  {
    description:
      'seven fluid wides and no solid: only the solid note, with a zero count',
    given: { depths: asDepths(7), wides: asWides({ solid: 0, fluid: 7 }) },
    expect: { output: ['solid fixes: 0 of the 4 needed'] },
  },
];

describe('getAllReflectionStepsOwedBeforeClose', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        getAllReflectionStepsOwedBeforeClose({
          reflection: asReflection(thisCase.given),
        }),
      ).toEqual(thisCase.expect.output);
    }),
  );
});
