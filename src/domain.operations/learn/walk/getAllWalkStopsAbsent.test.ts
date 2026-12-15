import { getAllWalkStopsAbsent } from './getAllWalkStopsAbsent';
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
    description: 'no stop recorded: all five absent, in rule order',
    given: { walk: asWalk([]) },
    expect: { output: ['daydream', 'feel', 'learn', 'zoomout', 'zoomin'] },
  },
  {
    description: 'a prefix recorded: the tail is absent',
    given: { walk: asWalk(['daydream', 'feel']) },
    expect: { output: ['learn', 'zoomout', 'zoomin'] },
  },
  {
    description: 'a gap in the record: the gap is absent, order kept',
    given: { walk: asWalk(['feel', 'zoomin']) },
    expect: { output: ['daydream', 'learn', 'zoomout'] },
  },
  {
    description: 'all five recorded: none absent',
    given: {
      walk: asWalk(['zoomin', 'zoomout', 'learn', 'feel', 'daydream']),
    },
    expect: { output: [] },
  },
];

describe('getAllWalkStopsAbsent', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getAllWalkStopsAbsent(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
