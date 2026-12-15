import { getOneReflectionRecordOfTurn } from './getOneReflectionRecordOfTurn';
import type { Reflection } from './Reflection';

const asReflection = (input: {
  depthTurns: number[];
  wideTurns: number[];
}): Reflection => ({
  slug: 'demo',
  about: 'a correction',
  file: null,
  openedAt: '2026-11-27',
  openedTurn: 0,
  stalls: 0,
  depths: input.depthTurns.map((turn, index) => ({
    n: index + 1,
    why: `why ${index + 1}`,
    skepticized: `against ${index + 1}`,
    turn,
    at: '2026-11-27',
  })),
  wides: input.wideTurns.map((turn, index) => ({
    k: index + 1,
    fix: `fix ${index + 1}`,
    kind: 'solid' as const,
    owner: 'learner',
    turn,
    at: '2026-11-27',
  })),
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'no records: null',
    given: { depthTurns: [], wideTurns: [], turn: 1 },
    expect: { output: null },
  },
  {
    description: 'a depth in the turn: its depth label',
    given: { depthTurns: [1, 2, 3], wideTurns: [], turn: 2 },
    expect: { output: 'depth 2' },
  },
  {
    description: 'a wide in the turn: its wide label',
    given: { depthTurns: [1], wideTurns: [2, 5], turn: 5 },
    expect: { output: 'wide 2' },
  },
  {
    description: 'a depth and a wide in one turn: the depth wins',
    given: { depthTurns: [4], wideTurns: [4], turn: 4 },
    expect: { output: 'depth 1' },
  },
  {
    description: 'records only in other turns: null',
    given: { depthTurns: [1], wideTurns: [2], turn: 3 },
    expect: { output: null },
  },
];

describe('getOneReflectionRecordOfTurn', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        getOneReflectionRecordOfTurn({
          reflection: asReflection(thisCase.given),
          turn: thisCase.given.turn,
        }),
      ).toEqual(thisCase.expect.output);
    }),
  );
});
