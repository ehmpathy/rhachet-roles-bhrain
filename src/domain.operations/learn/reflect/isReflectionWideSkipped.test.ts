import { isReflectionWideSkipped } from './isReflectionWideSkipped';
import type { Reflection, ReflectionWide } from './Reflection';

const asWides = (ks: number[]): ReflectionWide[] =>
  ks.map((k) => ({
    k,
    fix: `fix ${k}`,
    kind: 'solid' as const,
    owner: 'learner',
    turn: k,
    at: '2026-11-27',
  }));

const asReflection = (input: { wides: ReflectionWide[] }): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: [],
  wides: input.wides,
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'wide 1 never skips',
    given: { reflection: asReflection({ wides: [] }), k: 1 },
    expect: { output: false },
  },
  {
    description: 'wide 2 after wide 1: in order',
    given: { reflection: asReflection({ wides: asWides([1]) }), k: 2 },
    expect: { output: false },
  },
  {
    description: 'wide 4 with wide 3 absent: skipped',
    given: { reflection: asReflection({ wides: asWides([1, 2]) }), k: 4 },
    expect: { output: true },
  },
];

describe('isReflectionWideSkipped', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isReflectionWideSkipped(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
