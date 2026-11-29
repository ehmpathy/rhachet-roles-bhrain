import { UnexpectedCodePathError } from 'helpful-errors';
import {
  genTempDir,
  getError,
  given,
  then,
  useBeforeAll,
  when,
} from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { sayToClone } from './sayToClone';

/**
 * .what = integration cases for sayToClone (the `rhx clone say` boundary)
 * .why = this communicator crosses to the real `rhx clone say` command, so it is proven
 *        against the real binary — no mock. it covers the reached:FALSE door for real: a
 *        dispatch to a bogus address exits 2 (ConstraintError), which the communicator must
 *        classify as `{ reached: false }` — that is the daemon's dead-session self-exit signal.
 *        it ALSO covers the real execFile timeout + kill path: a sub-cost timeout forces the
 *        OS to SIGTERM the child, and the communicator must classify that killed exit as a
 *        GENUINE fault (a throw), never the exit-2 dead-session door.
 *
 * .note = the reached:TRUE path runs here against a stub `rhx` first on PATH (case3), which proves
 *         the argv, the cwd, and the exit-0 read; a say into a real enrolled LIVE clone stays the
 *         vision's must-validate spike, run on a real driver
 */
describe('sayToClone.integration', () => {
  given('[case1] a dispatch to an address no LIVE clone answers', () => {
    const scene = useBeforeAll(async () => {
      const result = await sayToClone({
        addr: '@:nonexistent-clone-for-test',
        what: 'you can do it! drive on, fulcrum, and converge',
      });
      return { result };
    });

    when('[t0] the boundary classifies the exit', () => {
      then('it reports the clone was not reached (dead-session door)', () => {
        expect(scene.result.reached).toBe(false);
      });

      then('it carries a reason for the unreachable clone', () => {
        if (scene.result.reached !== false)
          throw new Error('expected reached=false');
        expect(scene.result.reason).toContain('@:nonexistent-clone-for-test');
      });
    });
  });

  // the real OS-level timeout + kill path — the coverage gap the i029 review named. the other
  // cases exercise the exit-2 (reached:false) door; NONE forced an actual execFile timeout, so the
  // "killed child → genuine fault throw" classification was inferred from a code read only. here a
  // 1ms bound guarantees the real `rhx clone say` subprocess (a node spawn, tens of ms to start) is
  // killed by SIGTERM BEFORE it can exit — so execFile rejects with { killed: true, code: null },
  // which sayToClone must classify as a genuine fault (an UnexpectedCodePathError throw), NEVER as
  // the exit-2 dead-session door (which would mis-read a merely-slow-but-alive clone as gone). RED
  // if the killed branch were folded into reached:false; GREEN with the throw (rule.require.clamp-edge-cases).
  given('[case2] a dispatch bounded by a sub-cost timeout (real kill)', () => {
    const scene = useBeforeAll(async () => {
      const error = await getError(
        sayToClone({
          addr: '@:nonexistent-clone-for-test',
          what: 'you can do it! drive on, fulcrum, and converge',
          timeoutMs: 1,
        }),
      );
      return { error };
    });

    when('[t0] the boundary classifies the killed child', () => {
      then('it throws a genuine fault, not the reached:false door', () => {
        expect(scene.error).toBeInstanceOf(UnexpectedCodePathError);
      });

      then(
        'the fault names the timeout + the bound (errors-name-the-fix)',
        () => {
          expect(scene.error.message).toContain('timed out after 1ms');
          expect(scene.error.message).toContain('wedged');
        },
      );
    });
  });

  // the reached:TRUE door, with a stub `rhx` first on PATH that records what it was handed and
  // answers exit 0, as a LIVE clone's `rhx clone say` does. it proves the exact argv, the landed
  // result, and that the say runs from the git root of the caller's `cwd`, never the process cwd
  given(
    '[case3] a dispatch that a LIVE clone answers, from another repo',
    () => {
      const scene = useBeforeAll(async () => {
        const stubDir = genTempDir({ slug: 'say-to-clone-stub' });
        const repoRoot = genTempDir({ slug: 'say-to-clone-repo', git: true });
        const record = path.join(stubDir, 'said.txt');
        await fs.writeFile(
          path.join(stubDir, 'rhx'),
          [
            '#!/usr/bin/env bash',
            `pwd | tee "${record}"`,
            `printf '%s\\n' "$@" | tee -a "${record}"`,
            'exit 0',
            '',
          ].join('\n'),
          { mode: 0o755 },
        );
        const pathPrior = process.env.PATH;
        process.env.PATH = `${stubDir}:${pathPrior}`;
        const result = await sayToClone({
          addr: '@:live-clone-for-test',
          what: '🫧 one concern',
          cwd: repoRoot,
        }).finally(() => {
          process.env.PATH = pathPrior;
        });
        const said = (await fs.readFile(record, 'utf8')).trim().split('\n');
        return { result, said, repoRoot };
      });

      when('[t0] the clone answers', () => {
        then('the say reports the clone was reached', () => {
          expect(scene.result).toEqual({ reached: true });
        });

        then("it runs from the caller's repo root", async () => {
          expect(await fs.realpath(scene.said[0]!)).toEqual(
            await fs.realpath(scene.repoRoot),
          );
        });

        then("the argv is the vision's exact command", () => {
          expect(scene.said.slice(1)).toEqual([
            'clone',
            'say',
            '@:live-clone-for-test',
            '--what',
            '🫧 one concern',
          ]);
        });
      });
    },
  );

  // a nudge of many lines must land as ONE message: the stub counts its argv and keeps the last
  // argument byte for byte, so a split at a newline, or a shell expansion of `$` or a quote, shows
  given('[case4] a dispatch of a nudge that spans many lines', () => {
    const NUDGE = [
      '🫧 skeptic: 2 concerns',
      '- "the cache is warm" rests on no read',
      '- $HOME and `pwd` are text here, not a command',
    ].join('\n');
    const scene = useBeforeAll(async () => {
      const stubDir = genTempDir({ slug: 'say-to-clone-stub-lines' });
      const repoRoot = genTempDir({
        slug: 'say-to-clone-repo-lines',
        git: true,
      });
      const count = path.join(stubDir, 'argc.txt');
      const last = path.join(stubDir, 'last.txt');
      await fs.writeFile(
        path.join(stubDir, 'rhx'),
        [
          '#!/usr/bin/env bash',
          `printf '%s' "$#" | tee "${count}"`,
          `printf '%s' "\${@: -1}" | tee "${last}"`,
          'exit 0',
          '',
        ].join('\n'),
        { mode: 0o755 },
      );
      const pathPrior = process.env.PATH;
      process.env.PATH = `${stubDir}:${pathPrior}`;
      const result = await sayToClone({
        addr: '@:live-clone-for-test',
        what: NUDGE,
        cwd: repoRoot,
      }).finally(() => {
        process.env.PATH = pathPrior;
      });
      return {
        result,
        argc: await fs.readFile(count, 'utf8'),
        whatSaid: await fs.readFile(last, 'utf8'),
      };
    });

    when('[t0] the clone answers', () => {
      then('the say reports the clone was reached', () => {
        expect(scene.result).toEqual({ reached: true });
      });

      then('the nudge rides as one argument, not one per line', () => {
        expect(scene.argc).toEqual('5');
      });

      then('the clone receives the nudge byte for byte', () => {
        expect(scene.whatSaid).toEqual(NUDGE);
      });
    });
  });

  // the reached:TRUE door against the REAL `rhx clone say` and a REAL live clone. a live clone is
  // a seat this test cannot stand up itself, so the case is opt-in: `rhx test.clone.say.live
  // --addr @:<clone>` names a live seat and lifts the gate. its message opens with 🫧, the glyph
  // the instincts read as machine-said, so the seat that receives it judges naught of it.
  // the target must be IDLE: rhachet withholds a say into a seat whose screen it cannot read as
  // a clear input, and reports `focus-unrecognized`. it does so today even on an idle seat in auto
  // mode with a tasks panel (.dream/v2026_11_29.reseed.rhachet-clone-say-withholds-on-an-idle-seat.md)
  // so until rhachet lands that cure, the stub of [case3] and [case4] is the accepted stand-in for
  // the reached:true door in every default gate; this case lifts into the gate once a say can land
  const liveCloneAddr = process.env.BHRAIN_TEST_LIVE_CLONE_ADDR ?? null;
  const givenIfLiveClone = liveCloneAddr ? given : given.skip;
  givenIfLiveClone('[case5] a dispatch to a LIVE clone, real binary', () => {
    const scene = useBeforeAll(async () => {
      const result = await sayToClone({
        addr: liveCloneAddr!,
        what: '🫧 sayToClone [case5]: a real say into a live clone landed. no reply is owed.',
      });
      return { result };
    });

    when('[t0] the real clone answers', () => {
      then('the say reports the clone was reached', () => {
        expect(scene.result).toEqual({ reached: true });
      });
    });
  });
});
