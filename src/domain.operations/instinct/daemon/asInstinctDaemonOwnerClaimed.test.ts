import { given, then, when } from 'test-fns';

import { asInstinctDaemonOwnerClaimed } from './asInstinctDaemonOwnerClaimed';
import type { InstinctDaemonOwner } from './InstinctDaemonRecord';

const NOW = '2026-11-29T05:00:00.000Z';
const owner = (input: {
  pid: number;
  beatAgoMs: number;
}): InstinctDaemonOwner => ({
  schema: 1,
  version: '0.45.0',
  pid: input.pid,
  heartbeatAt: new Date(Date.parse(NOW) - input.beatAgoMs).toJSON(),
  generation: 4,
});
const claimOf = (input: { owner: InstinctDaemonOwner | null; pid: number }) =>
  asInstinctDaemonOwnerClaimed({
    owner: input.owner,
    version: '0.45.0',
    pid: input.pid,
    now: NOW,
    staleMs: 30_000,
  });

describe('asInstinctDaemonOwnerClaimed', () => {
  given('[case1] no owner record', () => {
    when('[t0] a pid claims', () => {
      then('it claims, at generation 1', () => {
        const result = claimOf({ owner: null, pid: 100 });
        expect(result).toEqual({
          claimed: true,
          ownerNext: {
            schema: 1,
            version: '0.45.0',
            pid: 100,
            heartbeatAt: NOW,
            generation: 1,
          },
        });
      });
    });
  });

  given('[case2] a live owner of another pid', () => {
    when('[t0] a second pid claims', () => {
      then('it is refused, the live owner unchanged', () => {
        const held = owner({ pid: 100, beatAgoMs: 3_000 });
        expect(claimOf({ owner: held, pid: 200 })).toEqual({
          claimed: false,
          ownerHeld: held,
        });
      });
    });
  });

  given('[case3] a live owner of the same pid', () => {
    when('[t0] it beats', () => {
      then('the heartbeat moves and the generation holds', () => {
        const result = claimOf({
          owner: owner({ pid: 100, beatAgoMs: 3_000 }),
          pid: 100,
        });
        expect(result.claimed).toEqual(true);
        if (!result.claimed) throw new Error('expected a claim');
        expect(result.ownerNext.heartbeatAt).toEqual(NOW);
        expect(result.ownerNext.generation).toEqual(4);
      });
    });
  });

  given('[case4] a stale owner of another pid', () => {
    when('[t0] a second pid claims', () => {
      then('it claims, with the next generation', () => {
        const result = claimOf({
          owner: owner({ pid: 100, beatAgoMs: 31_000 }),
          pid: 200,
        });
        expect(result.claimed).toEqual(true);
        if (!result.claimed) throw new Error('expected a claim');
        expect(result.ownerNext.pid).toEqual(200);
        expect(result.ownerNext.generation).toEqual(5);
      });
    });
  });
});
