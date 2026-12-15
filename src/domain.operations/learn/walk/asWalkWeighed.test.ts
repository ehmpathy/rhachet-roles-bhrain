import { given, then, when } from 'test-fns';

import { asWalkWeighed } from './asWalkWeighed';
import { WALK_RULES } from './WALK_RULES';
import type { Walk } from './Walk';

const KEY_FIRST = WALK_RULES.stops[0]!.key;
const CADENCE = { everyMins: 180, idleMins: 10 };
const NOW_ISO = '2026-11-21';

const WALK: Walk = {
  id: 'v2026_11_20.1',
  openedAt: '2026-11-20',
  openedTurn: 0,
  lastPromptedAt: '2026-11-20',
  stalls: 1,
  stops: [],
  captured: null,
  closedAt: null,
};

describe('asWalkWeighed', () => {
  given('[case1] a turn with a stop', () => {
    const walk = {
      ...WALK,
      stops: [{ key: KEY_FIRST, say: 'a say', turn: 3, at: '2026-11-20' }],
    };

    when('[t0] the turn is weighed', () => {
      then('the stalls reset to 0', () => {
        const output = asWalkWeighed({
          walk,
          turn: 3,
          nowIso: NOW_ISO,
          minsSincePrompted: 5,
          idleMins: null,
          cadence: CADENCE,
        });
        expect(output.stalls).toEqual(0);
      });
    });
  });

  given('[case2] a turn with no stop', () => {
    when('[t0] the turn is weighed', () => {
      then('it is one more stall', () => {
        const output = asWalkWeighed({
          walk: WALK,
          turn: 3,
          nowIso: NOW_ISO,
          minsSincePrompted: 5,
          idleMins: null,
          cadence: CADENCE,
        });
        expect(output.stalls).toEqual(2);
        expect(output.lastPromptedAt).toEqual(WALK.lastPromptedAt);
      });
    });
  });

  given('[case3] a walk past the stall cap', () => {
    const walk = { ...WALK, stalls: WALK_RULES.stallsMax + 1 };

    when('[t0] an interval has passed and a fresh idle wake is known', () => {
      then('it is re-armed', () => {
        const output = asWalkWeighed({
          walk,
          turn: 3,
          nowIso: NOW_ISO,
          minsSincePrompted: 200,
          idleMins: 30,
          cadence: CADENCE,
        });
        expect(output.stalls).toEqual(1);
        expect(output.lastPromptedAt).toEqual(NOW_ISO);
      });
    });

    when('[t1] no idle is known', () => {
      then('it stays lifted, never re-armed', () => {
        const output = asWalkWeighed({
          walk,
          turn: 3,
          nowIso: NOW_ISO,
          minsSincePrompted: 200,
          idleMins: null,
          cadence: CADENCE,
        });
        expect(output.stalls).toEqual(WALK_RULES.stallsMax + 2);
      });
    });
  });
});
