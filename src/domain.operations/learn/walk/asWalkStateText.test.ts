import { asWalkStateText } from './asWalkStateText';
import { WALK_RULES } from './WALK_RULES';
import type { Walk } from './Walk';

const WALK: Walk = {
  id: 'v2026_11_20.1',
  openedAt: '2026-11-20',
  openedTurn: 0,
  lastPromptedAt: '2026-11-20',
  stalls: 0,
  stops: [
    { key: WALK_RULES.stops[0]!.key, say: 'a say', turn: 0, at: '2026-11-20' },
  ],
  captured: null,
  closedAt: null,
};

const TEST_CASES = [
  {
    description: 'open: names the stop count',
    given: WALK,
    expect: 'open · stops 1/5',
  },
  {
    description: 'closed: names the date it closed, no clock',
    given: {
      ...WALK,
      closedAt: new Date(Date.parse('2026-11-21') + 90 * 60_000).toJSON(),
    },
    expect: 'closed 2026-11-21 · stops 1/5',
  },
];

describe('asWalkStateText', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asWalkStateText({ walk: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
