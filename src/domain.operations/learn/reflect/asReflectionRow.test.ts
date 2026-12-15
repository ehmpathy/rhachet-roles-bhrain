import { asReflectionRow } from './asReflectionRow';
import type { Reflection } from './Reflection';

const REFLECTION: Reflection = {
  slug: 'demo',
  about: 'a correction that names the act',
  file: null,
  openedAt: '2026-11-20',
  openedTurn: 0,
  stalls: 0,
  depths: [],
  wides: [],
  closedAt: null,
};

const TEST_CASES = [
  {
    description: 'open: names the step owed and the counts',
    given: REFLECTION,
    expect:
      'demo: owed depth 1 · deep 0/7 · wide 0/7 · a correction that names the act',
  },
  {
    description: 'closed: names closed in place of a step',
    given: { ...REFLECTION, closedAt: '2026-11-21' },
    expect:
      'demo: closed · deep 0/7 · wide 0/7 · a correction that names the act',
  },
];

describe('asReflectionRow', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asReflectionRow({ reflection: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
