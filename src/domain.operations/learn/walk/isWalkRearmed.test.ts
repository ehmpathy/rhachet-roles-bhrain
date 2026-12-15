import { isWalkRearmed } from './isWalkRearmed';

const CADENCE = { everyMins: 180, idleMins: 10 };

const TEST_CASES = [
  {
    description:
      'a walk under the stall cap is never re-armed: it still blocks',
    given: {
      stalls: 2,
      minsSincePrompted: 999,
      idleMins: 99,
      cadence: CADENCE,
    },
    expect: { output: false },
  },
  {
    description:
      'a lifted walk re-arms after a full interval and a fresh idle wake',
    given: {
      stalls: 3,
      minsSincePrompted: 240,
      idleMins: 45,
      cadence: CADENCE,
    },
    expect: { output: true },
  },
  {
    description:
      'a lifted walk prompted under a full interval ago stays lifted',
    given: { stalls: 3, minsSincePrompted: 30, idleMins: 45, cadence: CADENCE },
    expect: { output: false },
  },
  {
    description:
      'a lifted walk with idle unknown stays lifted: the hook never guesses idle',
    given: {
      stalls: 3,
      minsSincePrompted: 240,
      idleMins: null,
      cadence: CADENCE,
    },
    expect: { output: false },
  },
  {
    description: 'a lifted walk that woke from a short idle stays lifted',
    given: { stalls: 3, minsSincePrompted: 240, idleMins: 4, cadence: CADENCE },
    expect: { output: false },
  },
];

describe('isWalkRearmed', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isWalkRearmed(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
