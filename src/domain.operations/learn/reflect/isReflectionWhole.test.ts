import { isReflectionWhole } from './isReflectionWhole';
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
    description: 'seven depths, seven wides, four solid: whole',
    given: { depths: asDepths(7), wides: asWides({ solid: 4, fluid: 3 }) },
    expect: { output: true },
  },
  {
    description: 'six depths: not whole',
    given: { depths: asDepths(6), wides: asWides({ solid: 4, fluid: 3 }) },
    expect: { output: false },
  },
  {
    description: 'six wides: not whole',
    given: { depths: asDepths(7), wides: asWides({ solid: 4, fluid: 2 }) },
    expect: { output: false },
  },
  {
    description: 'seven of each, three solid: under the solid floor, not whole',
    given: { depths: asDepths(7), wides: asWides({ solid: 3, fluid: 4 }) },
    expect: { output: false },
  },
];

describe('isReflectionWhole', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isReflectionWhole({ reflection: asReflection(thisCase.given) }),
      ).toEqual(thisCase.expect.output);
    }),
  );
});
