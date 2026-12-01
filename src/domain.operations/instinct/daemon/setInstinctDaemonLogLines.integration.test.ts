import { genTempDir, given, then, useThen, when } from 'test-fns';

import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { setInstinctDaemonLogLines } from './setInstinctDaemonLogLines';

/**
 * .what = the text of a file, or null where it is absent
 */
const getTextOrNull = async (input: { path: string }): Promise<string | null> =>
  fs.readFile(input.path, 'utf-8').catch((error: unknown) => {
    if (isErrnoOfCode({ error, code: 'ENOENT' })) return null;
    throw error;
  });

describe('setInstinctDaemonLogLines', () => {
  given('[case1] a daemon whose log has not yet been written', () => {
    when('[t0] lines are appended twice, under the cap', () => {
      const result = useThen('both appends land', async () => {
        const log = path.join(
          genTempDir({ slug: 'instinct-daemon-log-fresh' }),
          'daemon',
          'daemon.log',
        );
        await setInstinctDaemonLogLines({
          log,
          lines: ['a', 'b'],
          capBytes: 1024,
        });
        await setInstinctDaemonLogLines({ log, lines: [], capBytes: 1024 });
        await setInstinctDaemonLogLines({ log, lines: ['c'], capBytes: 1024 });
        return {
          current: await getTextOrNull({ path: log }),
          prior: await getTextOrNull({ path: `${log}.1` }),
        };
      });

      then('the log holds every line, one per row, in order', () => {
        expect(result.current).toEqual('a\nb\nc\n');
      });

      then('no rotation happened, so no prior log exists', () => {
        expect(result.prior).toBeNull();
      });
    });
  });

  given('[case2] a daemon whose log has reached its cap', () => {
    when('[t0] lines are appended past the cap, then again', () => {
      const result = useThen('the log rotates at the cap', async () => {
        const log = path.join(
          genTempDir({ slug: 'instinct-daemon-log-cap' }),
          'daemon.log',
        );
        await setInstinctDaemonLogLines({
          log,
          lines: ['0123456789'],
          capBytes: 8,
        });
        const afterFirst = await getTextOrNull({ path: `${log}.1` });
        await setInstinctDaemonLogLines({ log, lines: ['next'], capBytes: 8 });
        await setInstinctDaemonLogLines({ log, lines: ['last'], capBytes: 8 });
        return {
          afterFirst,
          current: await getTextOrNull({ path: log }),
          prior: await getTextOrNull({ path: `${log}.1` }),
        };
      });

      then('a log under the cap at write time is never rotated', () => {
        expect(result.afterFirst).toBeNull();
      });

      then('the log at the cap moved whole to daemon.log.1', () => {
        expect(result.prior).toEqual('0123456789\n');
      });

      then('a fresh log holds every line after the rotation', () => {
        expect(result.current).toEqual('next\nlast\n');
      });
    });
  });

  given('[case3] two daemons that write a capped log at once', () => {
    when('[t0] each of 20 rounds writes past the cap from two writers', () => {
      const result = useThen('every round lands', async () => ({
        rounds: await Promise.all(
          Array.from({ length: 20 }, async (_, index) => {
            const log = path.join(
              genTempDir({ slug: `instinct-daemon-log-race-${index}` }),
              'daemon.log',
            );
            await setInstinctDaemonLogLines({
              log,
              lines: ['0123456789'],
              capBytes: 8,
            });
            await Promise.all([
              setInstinctDaemonLogLines({ log, lines: ['x'], capBytes: 8 }),
              setInstinctDaemonLogLines({ log, lines: ['y'], capBytes: 8 }),
            ]);
            return {
              current: await getTextOrNull({ path: log }),
              prior: await getTextOrNull({ path: `${log}.1` }),
            };
          }),
        ),
      }));

      then('one rotation keeps the capped log whole in daemon.log.1', () => {
        result.rounds.forEach((round) => {
          expect(round.prior).toEqual('0123456789\n');
        });
      });

      then('both writers lines survive in the fresh log', () => {
        result.rounds.forEach((round) => {
          expect(round.current?.split('\n').filter(Boolean).sort()).toEqual([
            'x',
            'y',
          ]);
        });
      });
    });
  });
});
