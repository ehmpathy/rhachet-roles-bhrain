import { isWalkTurnSpent } from './isWalkTurnSpent';
import type { WalkStop } from './Walk';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const STOP: WalkStop = {
  key: 'daydream',
  say: 'a daydream',
  turn: 3,
  at: atMins(721),
};

const TEST_CASES = [
  {
    description: 'a stop this turn with the hooks on: spent',
    given: { stopOfTurn: STOP, isHooksOn: true },
    expect: { output: true },
  },
  {
    description:
      'a stop this turn with the hooks off: not spent, no hook moves the turn',
    given: { stopOfTurn: STOP, isHooksOn: false },
    expect: { output: false },
  },
  {
    description: 'no stop this turn: not spent',
    given: { stopOfTurn: null, isHooksOn: true },
    expect: { output: false },
  },
];

describe('isWalkTurnSpent', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isWalkTurnSpent(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
