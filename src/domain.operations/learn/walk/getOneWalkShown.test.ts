import { getOneWalkShown } from './getOneWalkShown';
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

const TEST_CASES = [
  {
    description: 'no walks: null',
    given: { walks: [] as Walk[] },
    expect: { output: null },
  },
  {
    description: 'an open walk that is not last: the open walk wins',
    given: { walks: [OPEN_C, CLOSED_A, CLOSED_B] },
    expect: { output: OPEN_C },
  },
  {
    description: 'no open walk: the latest, which is the last one',
    given: { walks: [CLOSED_A, CLOSED_B] },
    expect: { output: CLOSED_B },
  },
  {
    description: 'one closed walk: that walk',
    given: { walks: [CLOSED_A] },
    expect: { output: CLOSED_A },
  },
];

describe('getOneWalkShown', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getOneWalkShown(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
