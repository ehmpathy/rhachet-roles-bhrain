import { given, then, when } from 'test-fns';

import { getAllWalkStopRefusals } from './getAllWalkStopRefusals';
import type { Walk, WalkStop } from './Walk';

const SAY_DAYDREAM =
  'A world where every seat that is corrected leaves behind a mechanism, so no human has to say the same words twice to any clone.';
const SAY_FEEL =
  'My attention pulls hard toward the review queue; the open pr feels heavy, and the walk itself feels alive and a little strange.';

const genWalk = (input: { stops: WalkStop[] }): Walk => ({
  id: 'v2026_11_27.1',
  openedAt: '2026-11-27',
  openedTurn: 0,
  lastPromptedAt: '2026-11-27',
  stalls: 0,
  stops: input.stops,
  captured: null,
  closedAt: null,
});

const NO_STOPS = genWalk({ stops: [] });
const DAYDREAM_DONE = genWalk({
  stops: [{ key: 'daydream', say: SAY_DAYDREAM, turn: 0, at: '2026-11-27' }],
});

describe('getAllWalkStopRefusals', () => {
  given('[case1] a walk with no stops', () => {
    when('[t0] a stop with a point is offered', () => {
      then('it lands', () => {
        expect(
          getAllWalkStopRefusals({
            walk: NO_STOPS,
            key: 'daydream',
            say: SAY_DAYDREAM,
          }),
        ).toEqual([]);
      });
    });

    when('[t1] a thin stop is offered', () => {
      then('it is refused, and names the floor', () => {
        const refusals = getAllWalkStopRefusals({
          walk: NO_STOPS,
          key: 'feel',
          say: 'tired, a bit off today.',
        });
        expect(refusals).toHaveLength(1);
        expect(refusals[0]).toContain(
          '--say is thin: it needs 80+ chars and 12+ words',
        );
      });
    });

    when('[t2] a learn stop with each item tagged is offered', () => {
      then('it lands', () => {
        const say = [
          'prevent: a stage list kept only in a reply, since the next seat cannot read a reply',
          'protect: the clamp that went red first, then green, on the doubled refusal header',
        ].join('\n');
        expect(
          getAllWalkStopRefusals({ walk: NO_STOPS, key: 'learn', say }),
        ).toEqual([]);
      });
    });

    when('[t3] a learn stop with an untagged item is offered', () => {
      then('it is refused, and names the tags', () => {
        const say = [
          'prevent: a stage list kept only in a reply, since the next seat cannot read a reply',
          'the walk suite ran slow on a loaded box and still came back green at the end',
        ].join('\n');
        const refusals = getAllWalkStopRefusals({
          walk: NO_STOPS,
          key: 'learn',
          say,
        });
        expect(refusals).toHaveLength(1);
        expect(refusals[0]).toContain('learn item is untagged');
        expect(refusals[0]).toContain('`prevent:`');
      });
    });

    when('[t4] a learn stop with a thin tagged item is offered', () => {
      then('it is refused, and names the floor', () => {
        const say = [
          'prevent: a stage list kept only in a reply, since the next seat cannot read a reply',
          'protect: green tests',
        ].join('\n');
        const refusals = getAllWalkStopRefusals({
          walk: NO_STOPS,
          key: 'learn',
          say,
        });
        expect(refusals).toHaveLength(1);
        expect(refusals[0]).toContain('is thin: 20+ chars after the tag');
      });
    });
  });

  given('[case2] a walk with a daydream stop done', () => {
    when('[t0] a stop that restates the earlier one is offered', () => {
      then('it is refused, and names it', () => {
        const refusals = getAllWalkStopRefusals({
          walk: DAYDREAM_DONE,
          key: 'feel',
          say: SAY_DAYDREAM,
        });
        expect(refusals).toEqual([
          '--say repeats the daydream stop: each stop looks from a new place, it never restates one',
        ]);
      });
    });

    when('[t1] a stop that looks from a new place is offered', () => {
      then('it lands beside the earlier one', () => {
        expect(
          getAllWalkStopRefusals({
            walk: DAYDREAM_DONE,
            key: 'feel',
            say: SAY_FEEL,
          }),
        ).toEqual([]);
      });
    });
  });
});
