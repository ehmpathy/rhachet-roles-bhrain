import { asReflectionStateText } from './asReflectionStateText';
import { REFLECT_RULES } from './REFLECT_RULES';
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
  closedAt?: string | null;
  stalls?: number;
}): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: input.stalls ?? 0,
  depths: input.depths,
  wides: input.wides,
  closedAt: input.closedAt ?? null,
});

const TEST_CASES = [
  {
    description: 'a fresh reflection is open with zero counts',
    given: { depths: asDepths(0), wides: asWides({ solid: 0, fluid: 0 }) },
    expect: { output: 'open · deep 0/7 · wide 0/7 · solid 0 (4+ needed)' },
  },
  {
    description: 'a partial reflection is open with its counts',
    given: { depths: asDepths(5), wides: asWides({ solid: 2, fluid: 1 }) },
    expect: { output: 'open · deep 5/7 · wide 3/7 · solid 2 (4+ needed)' },
  },
  {
    description: 'seven of each but three solid is still open',
    given: { depths: asDepths(7), wides: asWides({ solid: 3, fluid: 4 }) },
    expect: { output: 'open · deep 7/7 · wide 7/7 · solid 3 (4+ needed)' },
  },
  {
    description: 'a reflection past the stall cap reads dormant',
    given: {
      depths: asDepths(1),
      wides: asWides({ solid: 0, fluid: 0 }),
      stalls: REFLECT_RULES.stallsMax + 1,
    },
    expect: {
      output:
        'dormant (the hook sleeps; a set revives it) · deep 1/7 · wide 0/7 · solid 0 (4+ needed)',
    },
  },
  {
    description: 'a reflection at the stall cap is still open',
    given: {
      depths: asDepths(1),
      wides: asWides({ solid: 0, fluid: 0 }),
      stalls: REFLECT_RULES.stallsMax,
    },
    expect: { output: 'open · deep 1/7 · wide 0/7 · solid 0 (4+ needed)' },
  },
  {
    description: 'a whole reflection that is not closed has its close owed',
    given: { depths: asDepths(7), wides: asWides({ solid: 4, fluid: 3 }) },
    expect: {
      output: 'whole, close owed · deep 7/7 · wide 7/7 · solid 4 (4+ needed)',
    },
  },
  {
    description: 'a closed whole reflection reads closed',
    given: {
      depths: asDepths(7),
      wides: asWides({ solid: 4, fluid: 3 }),
      closedAt: '2026-11-28',
    },
    expect: { output: 'closed · deep 7/7 · wide 7/7 · solid 4 (4+ needed)' },
  },
  {
    description: 'closed wins over whole even when the record is short',
    given: {
      depths: asDepths(2),
      wides: asWides({ solid: 0, fluid: 0 }),
      closedAt: '2026-11-28',
    },
    expect: { output: 'closed · deep 2/7 · wide 0/7 · solid 0 (4+ needed)' },
  },
];

describe('asReflectionStateText', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asReflectionStateText({
        reflection: asReflection(thisCase.given),
      });
      expect(output).toEqual(thisCase.expect.output);
      expect(output).toContain(' · deep ');
      expect(output).toMatchSnapshot();
    }),
  );
});
