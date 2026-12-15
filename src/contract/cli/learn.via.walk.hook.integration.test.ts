import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { asLearnerRunsStable } from './.test/asLearnerRunsStable';

/**
 * .what = integration clamps for `rhx learn.via.walk.hook get | set on | set off | del`
 * .why = the walk hooks ship off; this toggle is the one door that turns them on, so each verb
 *        must converge, report what changed, and leave a tree it did not touch as it found it
 *
 * .note = the real skill shim, in temp git repos that link this package's built cli through
 *         node_modules, so this suite reads a built dist, as ci builds before it
 */
const REPO_ROOT: string = path.join(__dirname, '..', '..', '..');
const SHIM: string = path.join(
  REPO_ROOT,
  'src/domain.roles/learner/skills/learn.via.walk.hook.sh',
);
const MARKER =
  '.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk/.on';

type Run = { stdout: string; stderr: string; status: number | null };

const genRepo = (input: { slug: string }): string => {
  const repo = genTempDir({ slug: input.slug, git: true });
  fs.mkdirSync(path.join(repo, 'node_modules'), { recursive: true });
  fs.symlinkSync(
    REPO_ROOT,
    path.join(repo, 'node_modules', 'rhachet-roles-bhrain'),
  );
  return repo;
};

const run = (input: { repo: string; args: string[] }): Run => {
  const result = spawnSync('bash', [SHIM, ...input.args], {
    cwd: input.repo,
    encoding: 'utf-8',
    timeout: 60_000,
  });
  return {
    stdout: result.stdout,
    stderr: result.stderr,
    status: result.status,
  };
};

describe('learn.via.walk.hook', () => {
  given('[case1] a tree with the walk off, as it ships', () => {
    const repo = genRepo({ slug: 'walk-hook-toggle' });
    when(
      '[t0] the toggle is read, set off, set on twice, read, set off and on, and deleted',
      () => {
        const s = useBeforeAll(async () => {
          const getBefore = run({ repo, args: ['get'] });
          const offWhileOff = run({ repo, args: ['set', 'off'] });
          const on = run({ repo, args: ['set', 'on'] });
          const isMarkerAfterOn = fs.existsSync(path.join(repo, MARKER));
          const onAgain = run({ repo, args: ['set', 'on'] });
          const getAfter = run({ repo, args: ['get'] });
          const offWhileOn = run({ repo, args: ['set', 'off'] });
          const isMarkerAfterOff = fs.existsSync(path.join(repo, MARKER));
          const onOnceMore = run({ repo, args: ['set', 'on'] });
          const del = run({ repo, args: ['del'] });
          const isMarkerAfterDel = fs.existsSync(path.join(repo, MARKER));
          const delWhileOff = run({ repo, args: ['del'] });
          return {
            getBefore,
            offWhileOff,
            on,
            isMarkerAfterOn,
            onAgain,
            getAfter,
            offWhileOn,
            isMarkerAfterOff,
            onOnceMore,
            del,
            isMarkerAfterDel,
            delWhileOff,
          };
        });
        then('get reports off and names the command that turns it on', () => {
          expect(s.getBefore.status).toEqual(0);
          expect(s.getBefore.stdout).toContain('status = off');
          expect(s.getBefore.stdout).toContain(
            'rhx learn.via.walk.hook set on',
          );
        });
        then('set off over off is a no-op, and says so', () => {
          expect(s.offWhileOff.status).toEqual(0);
          expect(s.offWhileOff.stdout).toContain('already off');
        });
        then('🔴 set on writes the marker, and says it turned on', () => {
          expect(s.on.status).toEqual(0);
          expect(s.on.stdout).toContain('turned on');
          expect(s.isMarkerAfterOn).toEqual(true);
        });
        then('the set on render matches the snapshot', () => {
          expect(s.on.stdout).toMatchSnapshot();
        });
        then(
          'set on over on is a no-op; get then reports on and names the marker',
          () => {
            expect(s.onAgain.stdout).toContain('already on');
            expect(s.getAfter.stdout).toContain('status = on');
            expect(s.getAfter.stdout).toContain(MARKER);
          },
        );
        then('🔴 set off over on removes the marker, and says so', () => {
          expect(s.offWhileOn.status).toEqual(0);
          expect(s.offWhileOn.stdout).toContain('turned off');
          expect(s.isMarkerAfterOff).toEqual(false);
          expect(s.onOnceMore.stdout).toContain('turned on');
        });
        then('🔴 del removes the marker, as set off does', () => {
          expect(s.del.status).toEqual(0);
          expect(s.del.stdout).toContain('turned off');
          expect(s.isMarkerAfterDel).toEqual(false);
        });
        then('del over off is a no-op, exit 0, and says so', () => {
          expect(s.delWhileOff.status).toEqual(0);
          expect(s.delWhileOff.stdout).toContain('already off');
        });
        then('every render of the case matches the snapshot', () => {
          expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
        });
      },
    );
  });

  given('[case2] an unknown verb or flag, and --help', () => {
    const repo = genRepo({ slug: 'walk-hook-args' });
    when('[t0] bad verbs and flags are passed, and help is read', () => {
      const s = useBeforeAll(async () => ({
        none: run({ repo, args: [] }),
        badVerb: run({ repo, args: ['set', 'maybe'] }),
        bareSet: run({ repo, args: ['set'] }),
        badFlag: run({ repo, args: ['get', '--bogus'] }),
        help: run({ repo, args: ['--help'] }),
        helpShort: run({ repo, args: ['-h'] }),
        helpPastBadFlag: run({ repo, args: ['--bogus', '--help'] }),
      }));
      then(
        '🔴 --help wins over an unknown flag beside it: usage, exit 0',
        () => {
          expect(s.helpPastBadFlag.status).toEqual(0);
          expect(s.helpPastBadFlag.stdout).toEqual(s.help.stdout);
        },
      );
      then('-h is the same usage as --help', () => {
        expect(s.helpShort.status).toEqual(0);
        expect(s.helpShort.stdout).toEqual(s.help.stdout);
      });
      then('each unknown is refused, exit 2, with the fix named', () => {
        [s.none, s.badVerb, s.bareSet, s.badFlag].forEach((refused) => {
          expect(refused.status).toEqual(2);
          expect(refused.stderr).toContain(
            '✋ ConstraintError: learn.via.walk.hook:',
          );
          expect(refused.stderr).toContain('rhx learn.via.walk.hook --help');
        });
      });
      then(
        '--help states the default, the scope, and the price when off',
        () => {
          expect(s.help.status).toEqual(0);
          expect(s.help.stdout).toContain('default = off');
          expect(s.help.stdout).toContain('this tree only');
          expect(s.help.stdout).toContain('price when off');
        },
      );
      then('every render of the case matches the snapshot', () => {
        expect(asLearnerRunsStable({ runs: s })).toMatchSnapshot();
      });
    });
  });
});
