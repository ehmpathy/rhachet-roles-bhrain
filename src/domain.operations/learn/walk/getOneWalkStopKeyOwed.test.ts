import { getOneWalkStopKeyOwed } from './getOneWalkStopKeyOwed';
import type { WalkStopKey } from './WALK_RULES';
import type { Walk } from './Walk';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const asWalk = (keys: WalkStopKey[]): Walk => ({
  id: 'v2026_11_27.1',
  openedAt: atMins(540),
  openedTurn: 0,
  lastPromptedAt: atMins(540),
  stalls: 0,
  stops: keys.map((key, index) => ({
    key,
    say: `say ${key}`,
    turn: index,
    at: atMins(540),
  })),
  captured: null,
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'no stop recorded: daydream is owed',
    given: { walk: asWalk([]) },
    expect: { output: 'daydream' },
  },
  {
    description: 'two stops recorded in order: learn is owed',
    given: { walk: asWalk(['daydream', 'feel']) },
    expect: { output: 'learn' },
  },
  {
    description: 'a gap in the order: the first absent stop is owed',
    given: { walk: asWalk(['daydream', 'learn']) },
    expect: { output: 'feel' },
  },
  {
    description: 'all five recorded: null',
    given: {
      walk: asWalk(['daydream', 'feel', 'learn', 'zoomout', 'zoomin']),
    },
    expect: { output: null },
  },
];

describe('getOneWalkStopKeyOwed', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getOneWalkStopKeyOwed(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
