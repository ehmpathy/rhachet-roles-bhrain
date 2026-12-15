import { isReflectionDepthSkipped } from './isReflectionDepthSkipped';
import type { Reflection, ReflectionDepth } from './Reflection';

const asDepths = (ns: number[]): ReflectionDepth[] =>
  ns.map((n) => ({
    n,
    why: `why ${n}`,
    skepticized: `against ${n}`,
    turn: n,
    at: '2026-11-27',
  }));

const asReflection = (input: { depths: ReflectionDepth[] }): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: input.depths,
  wides: [],
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'depth 1 never skips',
    given: { reflection: asReflection({ depths: [] }), n: 1 },
    expect: { output: false },
  },
  {
    description: 'depth 3 after depth 2: in order',
    given: { reflection: asReflection({ depths: asDepths([1, 2]) }), n: 3 },
    expect: { output: false },
  },
  {
    description: 'depth 3 with depth 2 absent: skipped',
    given: { reflection: asReflection({ depths: asDepths([1]) }), n: 3 },
    expect: { output: true },
  },
];

describe('isReflectionDepthSkipped', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isReflectionDepthSkipped(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
