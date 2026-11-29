import { isInstinctDaemonTurnDue } from './isInstinctDaemonTurnDue';

const FLUSH = { reachMs: 180_000, capChars: 1_000 };
const NOW = new Date('2026-11-29T00:10:00Z');
const TURN = {
  entries: [],
  to: 10,
  turnFrom: 0,
  isComplete: false,
  oldestAt: '2026-11-29T00:09:00Z',
  chars: 100,
};

const TEST_CASES = [
  {
    description: 'no seat text: never due',
    turn: { ...TURN, chars: 0, isComplete: true },
    expect: false,
  },
  {
    description: 'a closed turn: due at once',
    turn: { ...TURN, isComplete: true },
    expect: true,
  },
  {
    description: 'an open turn under the reach: held',
    turn: TURN,
    expect: false,
  },
  {
    description: 'an open turn at the reach: due',
    turn: { ...TURN, oldestAt: '2026-11-29T00:07:00Z' },
    expect: true,
  },
  {
    description: 'an open turn at the cap: due',
    turn: { ...TURN, chars: 1_000 },
    expect: true,
  },
] as const;

describe('isInstinctDaemonTurnDue', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isInstinctDaemonTurnDue({
          turn: thisCase.turn,
          now: NOW,
          firstSeenAt: NOW,
          flush: FLUSH,
        }),
      ).toEqual(thisCase.expect);
    }),
  );
});
