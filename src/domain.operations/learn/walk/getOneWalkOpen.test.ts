import { getOneWalkOpen } from './getOneWalkOpen';
import type { Walk } from './Walk';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const asWalk = (input: { id: string; closedAt: string | null }): Walk => ({
  id: input.id,
  openedAt: atMins(540),
  openedTurn: 0,
  lastPromptedAt: atMins(540),
  stalls: 0,
  stops: [],
  captured: null,
  closedAt: input.closedAt,
});

const CLOSED_A = asWalk({ id: 'a', closedAt: atMins(600) });
const CLOSED_B = asWalk({ id: 'b', closedAt: atMins(660) });
const OPEN_C = asWalk({ id: 'c', closedAt: null });
const OPEN_D = asWalk({ id: 'd', closedAt: null });

const TEST_CASES = [
  {
    description: 'no walks: null',
    given: { walks: [] as Walk[] },
    expect: { output: null },
  },
  {
    description: 'all walks closed: null',
    given: { walks: [CLOSED_A, CLOSED_B] },
    expect: { output: null },
  },
  {
    description: 'one open walk among closed ones: the open walk',
    given: { walks: [CLOSED_A, OPEN_C, CLOSED_B] },
    expect: { output: OPEN_C },
  },
  {
    description: 'two open walks: the first open walk',
    given: { walks: [CLOSED_A, OPEN_C, OPEN_D] },
    expect: { output: OPEN_C },
  },
];

describe('getOneWalkOpen', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getOneWalkOpen(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
