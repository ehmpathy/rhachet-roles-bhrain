import { isWalkProgressed } from './isWalkProgressed';
import type { Walk } from './Walk';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const asWalk = (turns: number[]): Walk => ({
  id: 'v2026_11_27.1',
  openedAt: atMins(540),
  openedTurn: 0,
  lastPromptedAt: atMins(540),
  stalls: 0,
  stops: turns.map((turn, index) => ({
    key: (['daydream', 'feel', 'learn', 'zoomout', 'zoomin'] as const)[index]!,
    say: `say ${index}`,
    turn,
    at: atMins(540),
  })),
  captured: null,
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'a walk with no stop did not progress in any turn',
    given: { walk: asWalk([]), turn: 0 },
    expect: { output: false },
  },
  {
    description: 'a stop recorded in the turn: progressed',
    given: { walk: asWalk([1, 3]), turn: 3 },
    expect: { output: true },
  },
  {
    description: 'stops recorded only in other turns: not progressed',
    given: { walk: asWalk([1, 3]), turn: 2 },
    expect: { output: false },
  },
  {
    description: 'turn zero counts as a turn: progressed',
    given: { walk: asWalk([0]), turn: 0 },
    expect: { output: true },
  },
];

describe('isWalkProgressed', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isWalkProgressed(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
