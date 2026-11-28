import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { INSTINCT_ASK_ARTIFACT } from './meter/InstinctAskRecord';
import { setInstinctNudgeSaid } from './setInstinctNudgeSaid';

/**
 * .what = pin the clone serial the delivery reads, for the scope of one given
 * .why = a suite run from inside a live clone inherits that clone's serial; unpinned, a nudge
 *        would be said into the host's own session
 */
const useCloneSerial = (input: { serial: string | null }): void => {
  const serialPrior = process.env.RHACHET_CLONE_SERIAL;
  beforeAll(() => {
    if (input.serial === null) delete process.env.RHACHET_CLONE_SERIAL;
    if (input.serial !== null) process.env.RHACHET_CLONE_SERIAL = input.serial;
  });
  afterAll(() => {
    if (serialPrior === undefined) delete process.env.RHACHET_CLONE_SERIAL;
    if (serialPrior !== undefined)
      process.env.RHACHET_CLONE_SERIAL = serialPrior;
  });
};

describe('setInstinctNudgeSaid', () => {
  given('[case1] a session the enroller never spawned, so no address', () => {
    useCloneSerial({ serial: null });
    const scene = useBeforeAll(async () => {
      const repoRoot = genTempDir({ slug: 'instinct-nudge-unsaid' });
      const logDir = path.join(repoRoot, '.log/bhrain/instinct/ask');
      return { repoRoot, logDir };
    });

    when('[t0] a nudge is said, with the ask trail named', () => {
      const result = useBeforeAll(async () => ({
        outcome: await setInstinctNudgeSaid({
          text: 'a claim went unread',
          logDir: scene.logDir,
        }),
      }));

      then('the nudge is not said, and the reason names why', () => {
        expect(result.outcome).toEqual({
          said: false,
          reason: 'this session is no clone, so it has no address',
        });
      });

      then('the trail records the same outcome', async () => {
        const record = JSON.parse(
          await fs.readFile(
            path.join(scene.logDir, INSTINCT_ASK_ARTIFACT.nudge),
            'utf8',
          ),
        );
        expect(record).toEqual(result.outcome);
      });
    });

    when('[t1] a nudge is said, with no trail', () => {
      then('it returns the outcome all the same', async () => {
        // with no trail named, the delivery holds no path to write to
        const outcome = await setInstinctNudgeSaid({
          text: 'a claim went unread',
          logDir: null,
        });
        expect(outcome).toEqual({
          said: false,
          reason: 'this session is no clone, so it has no address',
        });
      });
    });
  });

  given(
    '[case2] a serial no live clone holds, said through the real rhx',
    () => {
      useCloneSerial({ serial: 'instinct-nudge-no-such-clone' });
      const scene = useBeforeAll(async () => {
        const repoRoot = genTempDir({ slug: 'instinct-nudge-unreached' });
        const logDir = path.join(repoRoot, '.log/bhrain/instinct/ask');
        return { repoRoot, logDir };
      });

      when('[t0] a nudge is said', () => {
        const result = useBeforeAll(async () => ({
          outcome: await setInstinctNudgeSaid({
            text: 'a claim went unread',
            logDir: scene.logDir,
          }),
        }));

        then('it is not said, and the reason names the address', () => {
          expect(result.outcome.said).toBe(false);
          if (result.outcome.said) return;
          expect(result.outcome.reason).toMatch(
            /clone @:instinct-nudge-no-such-clone not reachable/,
          );
        });

        then('the trail records the same outcome', async () => {
          const record = JSON.parse(
            await fs.readFile(
              path.join(scene.logDir, INSTINCT_ASK_ARTIFACT.nudge),
              'utf8',
            ),
          );
          expect(record).toEqual(result.outcome);
        });
      });
    },
  );

  given('[case3] a live clone answers the say', () => {
    /**
     * .mock = the `rhx` binary on PATH: a stub that records its argv and exits 0, as
     *         `rhx clone say` does when the clone at the address is LIVE
     * .why = a LIVE clone is a whole enrolled claude session; no test env holds one. the stub
     *        swaps only the binary: the real `sayToClone` execFile, its argv, its exit-code
     *        read, and the trail write all run for real
     * .real = case2 runs the real rhx against an address no clone holds (the exit 2 door);
     *         the turn the say opens inside the seat is rhachet's `clone say` contract
     */
    useCloneSerial({ serial: 'instinct-nudge-live-clone' });
    const scene = useBeforeAll(async () => {
      const repoRoot = genTempDir({ slug: 'instinct-nudge-said' });
      const logDir = path.join(repoRoot, '.log/bhrain/instinct/ask');
      const dirOfBin = path.join(repoRoot, 'bin');
      const argvFile = path.join(repoRoot, 'rhx.argv.txt');
      await fs.mkdir(dirOfBin, { recursive: true });
      await fs.writeFile(
        path.join(dirOfBin, 'rhx'),
        `#!/usr/bin/env bash\nprintf '%s\\n' "$@" > '${argvFile}'\nexit 0\n`,
        { mode: 0o755 },
      );
      return { repoRoot, logDir, dirOfBin, argvFile };
    });
    const pathPrior = process.env.PATH;
    beforeAll(() => {
      process.env.PATH = `${scene.dirOfBin}:${pathPrior}`;
    });
    afterAll(() => {
      process.env.PATH = pathPrior;
    });

    when('[t0] a flag is said', () => {
      const text =
        '🫧 instinct question-assumptions: what here was assumed, unquestioned?\n- "the cache is warm"';
      const result = useBeforeAll(async () => ({
        outcome: await setInstinctNudgeSaid({ text, logDir: scene.logDir }),
      }));

      then('it is said, to the own address of the seat', () => {
        expect(result.outcome).toEqual({
          said: true,
          address: '@:instinct-nudge-live-clone',
        });
      });

      then(
        'the say is the exact `rhx clone say <addr> --what <text>`',
        async () => {
          const argv = await fs.readFile(scene.argvFile, 'utf8');
          expect(argv).toEqual(
            [
              'clone',
              'say',
              '@:instinct-nudge-live-clone',
              '--what',
              text,
              '',
            ].join('\n'),
          );
        },
      );

      then('the trail records the same outcome', async () => {
        const record = JSON.parse(
          await fs.readFile(
            path.join(scene.logDir, INSTINCT_ASK_ARTIFACT.nudge),
            'utf8',
          ),
        );
        expect(record).toEqual(result.outcome);
      });
    });
  });
});
