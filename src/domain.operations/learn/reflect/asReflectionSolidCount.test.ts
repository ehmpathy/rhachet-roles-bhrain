import { asReflectionSolidCount } from './asReflectionSolidCount';
import type { Reflection, ReflectionWide } from './Reflection';

const asWides = (input: { solid: number; fluid: number }): ReflectionWide[] =>
  [
    ...Array.from({ length: input.fluid }, () => 'fluid' as const),
    ...Array.from({ length: input.solid }, () => 'solid' as const),
  ].map((kind, index) => ({
    k: index + 1,
    fix: `fix ${index + 1}`,
    kind,
    owner: 'learner',
    turn: index,
    at: '2026-11-27',
  }));

const asReflection = (wides: ReflectionWide[]): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: [],
  wides,
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'no wides: zero',
    given: asWides({ solid: 0, fluid: 0 }),
    expect: { output: 0 },
  },
  {
    description: 'only fluid wides: zero',
    given: asWides({ solid: 0, fluid: 3 }),
    expect: { output: 0 },
  },
  {
    description: 'a mix: only the solid ones count',
    given: asWides({ solid: 2, fluid: 5 }),
    expect: { output: 2 },
  },
  {
    description: 'only solid wides: all count',
    given: asWides({ solid: 7, fluid: 0 }),
    expect: { output: 7 },
  },
];

describe('asReflectionSolidCount', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asReflectionSolidCount({ reflection: asReflection(thisCase.given) }),
      ).toEqual(thisCase.expect.output);
    }),
  );
});
