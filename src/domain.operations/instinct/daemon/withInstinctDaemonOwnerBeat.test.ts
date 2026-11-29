import { getError, given, then, when } from 'test-fns';

import { withInstinctDaemonOwnerBeat } from './withInstinctDaemonOwnerBeat';

/**
 * .what = a unit of work that settles after `ms`
 */
const asWorkOf = (input: { ms: number }) => async (): Promise<string> =>
  new Promise<string>((done) => setTimeout(() => done('worked'), input.ms));

describe('withInstinctDaemonOwnerBeat', () => {
  given('[case1] a unit of work that outlasts several beat periods', () => {
    when('[t0] each beat is claimed', () => {
      then(
        'the owner is beaten while the work runs, and is not lost',
        async () => {
          const beats: number[] = [];
          const held = await withInstinctDaemonOwnerBeat(
            {
              beat: async () => {
                beats.push(beats.length);
                return { claimed: true };
              },
              everyMs: 20,
            },
            asWorkOf({ ms: 150 }),
          );
          expect(held.result).toEqual('worked');
          expect(held.isOwnerLost).toEqual(false);
          expect(beats.length).toBeGreaterThanOrEqual(3);
        },
      );
    });

    when('[t1] a beat is refused', () => {
      then('the owner reads as lost once the work settles', async () => {
        const held = await withInstinctDaemonOwnerBeat(
          { beat: async () => ({ claimed: false }), everyMs: 20 },
          asWorkOf({ ms: 100 }),
        );
        expect(held.result).toEqual('worked');
        expect(held.isOwnerLost).toEqual(true);
      });
    });

    when('[t2] a beat throws', () => {
      then(
        'the fault is rethrown after the work, never swallowed',
        async () => {
          const error = await getError(
            withInstinctDaemonOwnerBeat(
              {
                beat: async () => {
                  throw new Error('owner record write failed');
                },
                everyMs: 20,
              },
              asWorkOf({ ms: 100 }),
            ),
          );
          expect(error.message).toEqual('owner record write failed');
        },
      );
    });
  });

  given('[case2] a unit of work quicker than one beat period', () => {
    when('[t0] it runs', () => {
      then('no beat fires, and the timer is cleared', async () => {
        const beats: number[] = [];
        const held = await withInstinctDaemonOwnerBeat(
          {
            beat: async () => {
              beats.push(1);
              return { claimed: true };
            },
            everyMs: 200,
          },
          asWorkOf({ ms: 10 }),
        );
        await new Promise((done) => setTimeout(done, 300));
        expect(held.isOwnerLost).toEqual(false);
        expect(beats.length).toEqual(0);
      });
    });
  });
});
