import { getOneWalkStopOfTurn } from './getOneWalkStopOfTurn';
import type { Walk, WalkStop } from './Walk';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const asWalk = (input: { stops: WalkStop[] }): Walk => ({
  id: 'v2026_11_27.1',
  openedAt: atMins(720),
  openedTurn: 0,
  lastPromptedAt: atMins(720),
  stalls: 0,
  stops: input.stops,
  captured: null,
  closedAt: null,
});

const STOP_DAYDREAM: WalkStop = {
  key: 'daydream',
  say: 'a daydream',
  turn: 3,
  at: atMins(721),
};

const TEST_CASES = [
  {
    description: 'a stop recorded in the turn is found',
    given: { walk: asWalk({ stops: [STOP_DAYDREAM] }), turn: 3 },
    expect: { output: STOP_DAYDREAM },
  },
  {
    description: 'a turn with no stop yields null',
    given: { walk: asWalk({ stops: [STOP_DAYDREAM] }), turn: 4 },
    expect: { output: null },
  },
  {
    description: 'a walk with no stops yields null',
    given: { walk: asWalk({ stops: [] }), turn: 0 },
    expect: { output: null },
  },
];

describe('getOneWalkStopOfTurn', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getOneWalkStopOfTurn(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
