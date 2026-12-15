import { asWalkOwedStep } from './asWalkOwedStep';
import { WALK_RULES, type WalkStopKey } from './WALK_RULES';
import type { Walk } from './Walk';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const asWalk = (input: {
  keys: WalkStopKey[];
  closedAt?: string | null;
}): Walk => ({
  id: 'v2026_11_27.1',
  openedAt: atMins(540),
  openedTurn: 0,
  lastPromptedAt: atMins(540),
  stalls: 0,
  stops: input.keys.map((key, index) => ({
    key,
    say: `say ${key}`,
    turn: index,
    at: atMins(540),
  })),
  captured: null,
  closedAt: input.closedAt ?? null,
});

const ALL_KEYS = WALK_RULES.stops.map((stop) => stop.key);

const TEST_CASES = [
  {
    description: 'a walk with no stop owes stop 1, daydream',
    given: { walk: asWalk({ keys: [] }) },
    expect: {
      output: {
        step: 'stop 1 of 5, daydream',
        question: WALK_RULES.stops[0].question,
        cmd: "rhx learn.via.walk set --stop daydream --say '<text>'",
      },
    },
  },
  {
    description: 'a walk with two stops owes stop 3, learn',
    given: { walk: asWalk({ keys: ['daydream', 'feel'] }) },
    expect: {
      output: {
        step: 'stop 3 of 5, learn',
        question: WALK_RULES.stops[2].question,
        cmd: "rhx learn.via.walk set --stop learn --say '<text>'",
      },
    },
  },
  {
    description: 'a walk with four stops owes the last stop, zoomin',
    given: {
      walk: asWalk({ keys: ['daydream', 'feel', 'learn', 'zoomout'] }),
    },
    expect: {
      output: {
        step: 'stop 5 of 5, zoom in',
        question: WALK_RULES.stops[4].question,
        cmd: "rhx learn.via.walk set --stop zoomin --say '<text>'",
      },
    },
  },
  {
    description: 'a walk with all five stops owes the close, not a stop',
    given: { walk: asWalk({ keys: ALL_KEYS }) },
    expect: {
      output: {
        step: 'close',
        question:
          'the walk is whole. close it: it lands in the walk journal, so the walk outlives the session.',
        cmd: "rhx learn.via.walk close [--captured '<what you captured>'] [--file <journal md>]",
      },
    },
  },
  {
    description: 'a closed walk owes naught, even with stops left',
    given: {
      walk: asWalk({ keys: ['daydream'], closedAt: atMins(600) }),
    },
    expect: { output: null },
  },
];

describe('asWalkOwedStep', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asWalkOwedStep(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
