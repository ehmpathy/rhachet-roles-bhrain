import { asReflectionOwedNudge } from './asReflectionOwedNudge';
import type { Reflection, ReflectionDepth, ReflectionWide } from './Reflection';

const asDepths = (count: number): ReflectionDepth[] =>
  Array.from({ length: count }, (_, index) => ({
    n: index + 1,
    why: `why ${index + 1}`,
    skepticized: `against ${index + 1}`,
    turn: index,
    at: '2026-11-27',
  }));

const asWides = (count: number): ReflectionWide[] =>
  Array.from({ length: count }, (_, index) => ({
    k: index + 1,
    fix: `fix ${index + 1}`,
    kind: 'solid' as const,
    owner: 'learner',
    turn: index,
    at: '2026-11-27',
  }));

const asReflection = (input: {
  depths: number;
  wides: number;
}): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: asDepths(input.depths),
  wides: asWides(input.wides),
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'no depth yet: asks for why1, never for a deeper answer',
    given: { depths: 0, wides: 0 },
    expect: { has: 'answer why1 first', lacks: 'deeper' },
  },
  {
    description: 'a depth owed past the first: go deeper on the last answer',
    given: { depths: 3, wides: 0 },
    expect: { has: 'go deeper on the last answer', lacks: 'why1' },
  },
  {
    description: 'a wide owed: one more fix, never a depth',
    given: { depths: 7, wides: 2 },
    expect: { has: 'name one more fix', lacks: 'deeper' },
  },
  {
    description: 'whole: only the close is left',
    given: { depths: 7, wides: 7 },
    expect: { has: 'close it', lacks: 'deeper' },
  },
];

describe('asReflectionOwedNudge', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const nudge = asReflectionOwedNudge({
        reflection: asReflection(thisCase.given),
      });
      expect(nudge).toContain(thisCase.expect.has);
      expect(nudge).not.toContain(thisCase.expect.lacks);
    }),
  );
});
