import * as fs from 'node:fs';
import * as path from 'node:path';
import { genTempDir, given, then, useBeforeAll, useThen, when } from 'test-fns';

import { asDispatcherMetadataMasked } from './.test/asDispatcherMetadataMasked';
import { genTempDirForRhachet } from './.test/genTempDirForRhachet';
import { asChildEnv, invokeShellCommand } from './.test/invokeRouteSkill';

const ASSETS_DIR = path.join(__dirname, '.test/assets/route-driver');
const AUTHOR_OF_ROLE = 'repo=bhrain/role=learner';
const STATE_PATH_SHOWN = '.meter/learn.terms.hook.json';
const TERMS_HOOK_COMMAND =
  './node_modules/.bin/rhx learn.domain.terms --when hook.onStop';

/**
 * .what = runs one shell command in the fixture, with HOME pointed at the fixture's own home
 * .why = rhachet's grove settings layer links to $HOME/.claude/settings.json; a temp home keeps
 *        the host's settings out of reach, both as input and as a write target
 */
const runRhx = async (input: { cmd: string; cwd: string; home: string }) =>
  invokeShellCommand({
    cmd: input.cmd,
    cwd: input.cwd,
    env: asChildEnv({
      overrides: { HOME: input.home, CLAUDE_CONFIG_DIR: undefined },
    }),
  });

const ANSI_COLOR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');

/**
 * .what = one stream of a command's output, with the bytes that vary per run tokenized
 * .why = the snapshot pins what a human sees. the color codes rhachet wraps a refusal in are
 *        stripped, so the frame reads as the terminal renders it; the temp repo, the temp home,
 *        the host path to this package's dist, each backup's stamp, and rhachet's link counts
 *        vary per run, and no other byte does
 */
const asFramedOutput = (input: {
  text: string;
  scene: { tempDir: string; home: string };
}): string =>
  input.text
    .replace(ANSI_COLOR, '')
    .split(fs.realpathSync(input.scene.tempDir))
    .join('$REPO')
    .split(input.scene.tempDir)
    .join('$REPO')
    .split(fs.realpathSync(input.scene.home))
    .join('$HOME')
    .split(input.scene.home)
    .join('$HOME')
    .replace(/(?:\.\.\/)+\S*?\/dist\//g, '$PACKAGE/dist/')
    .replace(/\d{4}-\d\d-\d\dT\d\d-\d\d-\d\dZ\.\d+/g, '$STAMP')
    .replace(/\d+ (brief|skill|init)\(s\)/g, '$N $1(s)');

/**
 * .what = a fresh temp repo rhachet laid out, with its own temp home
 * .why = each given owns its repo, so a refusal scene never inherits the journey's file
 */
const genScene = (input: { slug: string }) => {
  const tempDir = genTempDirForRhachet({ slug: input.slug, clone: ASSETS_DIR });

  // rhachet syncs role hooks only into a brain an installed package supplies a hooks adapter
  // for, and it finds brains through package.json; the shared fixture lists none, so this
  // journey names the anthropic brain, whose package the fixture already links
  const packageJsonPath = path.join(tempDir, 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8')) as {
    devDependencies?: Record<string, string>;
  };
  fs.writeFileSync(
    packageJsonPath,
    JSON.stringify(
      {
        ...packageJson,
        devDependencies: {
          ...packageJson.devDependencies,
          'rhachet-brains-anthropic': '*',
        },
      },
      null,
      2,
    ),
  );

  const home = path.join(tempDir, '.home');
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');
  return { tempDir, home };
};

/**
 * .what = the repo layer path a session reads on the split layout
 * .why = every scene asserts on, or tampers with, this one file
 */
const asRepoLayerPath = (input: { tempDir: string }): string =>
  path.join(input.tempDir, '.claude', 'settings.of.repo.json');

/**
 * .what = whether the clone's opt-in state file is present
 * .why = the toggle writes only this file; the hook reads only its presence (fulcrum F063)
 */
const isStateFound = (input: { tempDir: string }): boolean =>
  fs.existsSync(path.join(input.tempDir, STATE_PATH_SHOWN));

/**
 * .what = the learner's Stop commands, as the hook dispatch manifest a session reads holds them
 * .why = rhachet >=1.54 holds each role hook in this manifest; a v1 rule is one line of `\x1f`
 *        fields, with the event first, the author fourth, and the command ninth
 */
const getManifestTermsCommands = (input: { tempDir: string }): string[] =>
  fs
    .readFileSync(
      path.join(input.tempDir, '.claude', 'hooks.dispatch.manifest'),
      'utf8',
    )
    .split('\n')
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .map((line) => line.split('\x1f'))
    .filter((fields) => fields[0] === 'Stop' && fields[3] === AUTHOR_OF_ROLE)
    .map((fields) => fields[8] ?? '');

/**
 * .what = stop a session, as claude does: rhachet's dispatcher on the repo's own manifest
 * .why = the promise is about sessions: a stale stop is held, a fresh or unopted one passes
 */
const runStop = async (input: { tempDir: string; home: string }) =>
  runRhx({
    cmd: "echo '{}' | bash node_modules/rhachet/bin/hooks.dispatch.sh .claude/hooks.dispatch.manifest Stop",
    cwd: input.tempDir,
    home: input.home,
  });

/**
 * .what = every Stop command in the repo layer that runs the term hook, under any author
 * .why = the role declares the hook in the manifest, so a settings entry that runs it is a
 *        legacy copy; "no term hook in the settings" is a claim about every author
 */
const getTermsHookCommandsAnyAuthor = (input: { tempDir: string }): string[] => {
  const settings = JSON.parse(fs.readFileSync(asRepoLayerPath(input), 'utf8')) as {
    hooks?: Record<string, { hooks?: { command?: string }[] }[]>;
  };
  return (settings.hooks?.Stop ?? [])
    .flatMap((block) => block.hooks ?? [])
    .map((hook) => hook.command ?? '')
    .filter((command) => command.includes('learn.domain.terms'));
};

/**
 * .what = acceptance journey: the learner's term hook toggle, through the published cli
 * .why = the wish: `rhx learn.terms.hook get | set on | set off | del`, default off, each verb
 *        idempotent. this drives the real `npx rhx` in a repo rhachet laid out, so skill
 *        discovery, the cli subpath, the role-declared hook, and the opt-in state are all real
 *        (fulcrum F063: the role declares the Stop hook; the toggle writes only the state)
 * .note = the layout flip under the hold (case=11) is clamped only at the integration grain:
 *         it needs an outside actor to hold rhachet's own lock while the split file appears,
 *         a race the published cli gives no seam to stage
 * .note = the parse refusals (no verb, `set` bare or with an unknown value, a stray arg, a flag
 *         a verb does not read) and the settings faults (an unreadable target, a hold past its
 *         wait, a `.claude` that is a file) run at the integration grain through the same cli
 *         wrapper (`learn.terms.hook.integration.test.ts` case7, case16-18); this journey runs
 *         the unknown verb and the five unwalkable-target refusals through `npx rhx`
 * .note = every scene runs on the split layout `rhx init` lays out; the old layout (a real
 *         `.claude/settings.json`) is clamped at integration through the same cli (F24)
 */
describe('learner.terms.hook.journey.acceptance', () => {
  given('[case1] a repo that links the learner', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-terms-hook-journey' }),
    );

    when('[t0] rhx init --roles learner --hooks runs', () => {
      const result = useThen('init runs', async () =>
        runRhx({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0', () => {
        expect(result.code).toEqual(0);
      });

      then('the manifest holds the term hook, declared by the role', () => {
        expect(getManifestTermsCommands(scene)).toEqual([TERMS_HOOK_COMMAND]);
      });

      then('the default is off: no state, and no settings entry under any author', () => {
        expect(isStateFound(scene)).toEqual(false);
        expect(getTermsHookCommandsAnyAuthor(scene)).toEqual([]);
      });

      then('the framed init block matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${result.stdout}${result.stderr}`, scene }),
        ).toMatchSnapshot(
          'rhx init --roles learner --hooks - no state, no settings term hook',
        );
      });
    });

    when('[t1] get runs before any set on', () => {
      const result = useThen('get runs', async () =>
        runRhx({
          cmd: 'npx rhx learn.terms.hook get',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0 and reports disabled', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('status = disabled');
      });

      then('the output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${result.stdout}${result.stderr}`, scene }),
        ).toMatchSnapshot('get - disabled');
      });
    });

    when('[t2] set on runs', () => {
      const result = useThen('set on runs', async () =>
        runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0 and reports added', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('status = enabled (added)');
      });

      then('the state is written, and the settings hold no term hook', () => {
        expect(isStateFound(scene)).toEqual(true);
        expect(getTermsHookCommandsAnyAuthor(scene)).toEqual([]);
      });

      then('the output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${result.stdout}${result.stderr}`, scene }),
        ).toMatchSnapshot('set on - added');
      });
    });

    when('[t3] set on runs again', () => {
      const result = useThen('set on runs again', async () =>
        runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0, reports already enabled, and the state stands', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('status = already enabled');
        expect(isStateFound(scene)).toEqual(true);
      });

      then('the output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${result.stdout}${result.stderr}`, scene }),
        ).toMatchSnapshot('set on - already enabled');
      });
    });

    when('[t4] rhx init --hooks re-syncs the roles', () => {
      const out = useThen('re-init runs, then get', async () => {
        const resync = await runRhx({
          cmd: 'npx rhx init --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const stateFound = isStateFound(scene);
        const commands = getManifestTermsCommands(scene);
        const get = await runRhx({
          cmd: 'npx rhx learn.terms.hook get',
          cwd: scene.tempDir,
          home: scene.home,
        });
        return { resync, stateFound, commands, get };
      });

      then('it exits 0; the state and the declared hook survive the re-sync', () => {
        expect(out.resync.code).toEqual(0);
        expect(out.stateFound).toEqual(true);
        expect(out.commands).toEqual([TERMS_HOOK_COMMAND]);
      });

      then('get still reports enabled', () => {
        expect(out.get.code).toEqual(0);
        expect(out.get.stdout).toContain('status = enabled');
      });

      then('the framed re-init block matches the snapshot', () => {
        expect(
          asFramedOutput({
            text: `${out.resync.stdout}${out.resync.stderr}`,
            scene,
          }),
        ).toMatchSnapshot('rhx init --hooks - re-sync, hooks need no change');
      });

      then('the get output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${out.get.stdout}${out.get.stderr}`, scene }),
        ).toMatchSnapshot('get - enabled');
      });
    });

    when('[t5] set off runs', () => {
      const result = useThen('set off runs', async () =>
        runRhx({
          cmd: 'npx rhx learn.terms.hook set off',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0, reports removed, and the state is gone', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('status = disabled (removed)');
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${result.stdout}${result.stderr}`, scene }),
        ).toMatchSnapshot('set off - removed');
      });
    });

    when('[t6] set off runs again', () => {
      const result = useThen('set off runs again', async () =>
        runRhx({
          cmd: 'npx rhx learn.terms.hook set off',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0 and reports already disabled', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('status = already disabled');
      });

      then('the output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${result.stdout}${result.stderr}`, scene }),
        ).toMatchSnapshot('set off - already disabled');
      });
    });

    when('[t7] an unknown verb runs', () => {
      const result = useThen('a bad verb runs', async () =>
        runRhx({
          cmd: 'npx rhx learn.terms.hook toggle',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 2 and names the verbs', () => {
        // each verb is matched as its own row of the tree, so a word that merely holds
        //   the verb (`target`, `disabled`) cannot pass for it
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('unknown verb `toggle`');
        expect(result.stderr).toMatch(/─ get\s+report/);
        expect(result.stderr).toMatch(/─ set on\s+turn the onStop term hook on/);
        expect(result.stderr).toMatch(/─ set off\s+turn it off/);
        expect(result.stderr).toMatch(/─ del\s+turn it off \(an alias of set off\)/);
      });

      then('the stderr matches the snapshot, its banner shown once', () => {
        // stdout holds only rhachet's run banner, which stderr repeats above the refusal
        expect(asFramedOutput({ text: result.stderr, scene })).toMatchSnapshot(
          'unknown verb',
        );
      });
    });

    when('[t8] --help runs', () => {
      const result = useThen('help runs', async () =>
        runRhx({
          cmd: 'npx rhx learn.terms.hook --help',
          cwd: scene.tempDir,
          home: scene.home,
        }),
      );

      then('it exits 0 and states what it does, the usage, the verbs, an example, and the default', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('what = turn the learner');
        expect(result.stdout).toContain('usage = rhx learn.terms.hook <verb>');
        expect(result.stdout).toMatch(/─ rhx learn\.terms\.hook set on\s+#/);
        expect(result.stdout).toMatch(/─ get\s+report/);
        expect(result.stdout).toContain('default = disabled');
      });

      then('the output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${result.stdout}${result.stderr}`, scene }),
        ).toMatchSnapshot('help');
      });
    });

    when('[t9] set on runs, then del, the alias of set off', () => {
      const out = useThen('set on, then del', async () => {
        const setOn = await runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const del = await runRhx({
          cmd: 'npx rhx learn.terms.hook del',
          cwd: scene.tempDir,
          home: scene.home,
        });
        return { setOn, del };
      });

      then('del exits 0, reports removed, and the state is gone', () => {
        expect(out.setOn.code).toEqual(0);
        expect(out.del.code).toEqual(0);
        expect(out.del.stdout).toContain('status = disabled (removed)');
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the del output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${out.del.stdout}${out.del.stderr}`, scene }),
        ).toMatchSnapshot('del - removed');
      });
    });
  });

  given('[case2] an enabled repo whose learner rhachet later unlinks', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-terms-hook-unlinked' }),
    );

    when('[t0] rhachet unlinks the learner, and a session stops', () => {
      // `--roles -learner` is rhachet's own unlink: it drops the role and re-syncs the hooks.
      //   a link removed by hand is not an unlink rhachet sees; case10 drives that stale window.
      //   the skeptic rides along, as a peer role with hooks of its own: rhachet 1.54 prunes a
      //   departed role's hooks only while some linked role still declares hooks (its sync
      //   returns before the prune when none do; caught as a reseed dream to rhachet). the
      //   skeptic's own stop hook is silent with no state, so the stop below stays exact
      const out = useThen('init, set on, unlink, then a stop', async () => {
        const init = await runRhx({
          cmd: 'npx rhx init --roles learner skeptic --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const setOn = await runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const resync = await runRhx({
          cmd: 'npx rhx init --roles -learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const commands = getManifestTermsCommands(scene);
        const fired = await runStop(scene);
        return { init, setOn, resync, commands, fired };
      });

      then('the setup ran clean, and the unlink dropped the declared hook', () => {
        // the hook goes with the role: no unlinked role leaves a hook behind
        expect(out.init.code).toEqual(0);
        expect(out.setOn.code).toEqual(0);
        expect(out.resync.code).toEqual(0);
        expect(out.commands).toEqual([]);
      });

      then('the stop passes: exit 0, no stderr, no term nudge', () => {
        // stdout holds only the skeptic hook's run banner, which a stop at exit 0 never shows
        expect(out.fired.code).toEqual(0);
        expect(out.fired.stderr).toEqual('');
        expect(out.fired.stdout).not.toContain('learn.domain.terms');
      });

      then('the learner is quiet: the only stdout is the skeptic hook banner', () => {
        expect({
          stdout: asFramedOutput({ text: out.fired.stdout, scene }),
          stderr: asFramedOutput({ text: out.fired.stderr, scene }),
        }).toMatchSnapshot('stop - learner unlinked, skeptic banner alone on stdout');
      });
    });
  });

  given('[case3] a repo layer that is not valid json', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-terms-hook-bad-json' }),
    );
    const BODY_BAD = '{ "hooks": {}, }';

    when('[t0] set on runs over the broken file', () => {
      const out = useThen('init, break the file, then set on', async () => {
        const init = await runRhx({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        fs.writeFileSync(asRepoLayerPath(scene), BODY_BAD);
        const setOn = await runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        });
        return { init, setOn, after: fs.readFileSync(asRepoLayerPath(scene), 'utf8') };
      });

      then('it exits 2 with the qualified header and the fix', () => {
        expect(out.init.code).toEqual(0);
        expect(out.setOn.code).toEqual(2);
        expect(out.setOn.stderr).toContain(
          '✋ ConstraintError: the settings target is not valid json',
        );
        expect(out.setOn.stderr).toContain('├─ parse = ');
        expect(out.setOn.stderr).toContain('fix: repair the json, then rerun');
      });

      then('the file is byte-identical', () => {
        expect(out.after).toEqual(BODY_BAD);
      });

      then('the stderr matches the snapshot', () => {
        expect(asFramedOutput({ text: out.setOn.stderr, scene })).toMatchSnapshot(
          'set on - refused, not valid json',
        );
      });
    });
  });

  given('[case4] a repo layer that is a link', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-terms-hook-link' }),
    );

    when('[t0] set on runs over the link', () => {
      const out = useThen('init, swap the file for a link, then set on', async () => {
        const init = await runRhx({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const elsewhere = path.join(scene.home, 'elsewhere.json');
        fs.writeFileSync(elsewhere, '{}');
        fs.rmSync(asRepoLayerPath(scene));
        fs.symlinkSync(elsewhere, asRepoLayerPath(scene));
        const setOn = await runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        });
        return { init, setOn, elsewhere: fs.readFileSync(elsewhere, 'utf8') };
      });

      then('it exits 2 with the qualified header and the fix', () => {
        expect(out.init.code).toEqual(0);
        expect(out.setOn.code).toEqual(2);
        expect(out.setOn.stderr).toContain(
          '✋ ConstraintError: the settings target is a link',
        );
        expect(out.setOn.stderr).toContain('fix: replace the link with a real file');
      });

      then('the file behind the link is untouched', () => {
        expect(out.elsewhere).toEqual('{}');
      });

      then('the stderr matches the snapshot', () => {
        expect(asFramedOutput({ text: out.setOn.stderr, scene })).toMatchSnapshot(
          'set on - refused, a link',
        );
      });
    });
  });

  // the other target shapes a verb refuses, each over its own repo, each through `npx rhx`
  const REFUSALS: {
    slug: string;
    scenario: string;
    tamper: (input: { tempDir: string; home: string }) => void;
    header: string;
    fix: string;
  }[] = [
    {
      slug: 'unwalkable',
      scenario: 'a repo layer whose hooks shape no verb can walk',
      tamper: (scene) =>
        fs.writeFileSync(asRepoLayerPath(scene), '{ "hooks": { "Stop": "x" } }'),
      header: '✋ ConstraintError: the settings target holds a shape learn.terms.hook cannot walk',
      fix: 'fix: make hooks map each event to a list of { matcher, hooks }',
    },
    {
      slug: 'dir',
      scenario: 'a dir at the repo layer path',
      tamper: (scene) => {
        fs.rmSync(asRepoLayerPath(scene));
        fs.mkdirSync(asRepoLayerPath(scene));
      },
      header: '✋ ConstraintError: the settings target is a dir',
      fix: 'fix: replace the dir with a settings json file',
    },
    {
      slug: 'outside-repo',
      scenario: 'a .claude dir that resolves outside the repo',
      tamper: (scene) => {
        // the temp home sits inside the temp repo, so the outside dir is a temp dir of its own
        const outside = genTempDir({ slug: 'learner-terms-hook-outside' });
        fs.rmSync(path.join(scene.tempDir, '.claude'));
        fs.symlinkSync(outside, path.join(scene.tempDir, '.claude'));
      },
      header: '✋ ConstraintError: the settings target resolves outside the repo',
      fix: 'fix: point .claude at a dir inside the repo',
    },
  ];

  REFUSALS.forEach((refusal, index) =>
    given(`[case${5 + index}] ${refusal.scenario}`, () => {
      const scene = useBeforeAll(async () =>
        genScene({ slug: `learner-terms-hook-${refusal.slug}` }),
      );

      when('[t0] set on runs over it', () => {
        const out = useThen('init, tamper, then set on', async () => {
          const init = await runRhx({
            cmd: 'npx rhx init --roles learner --hooks',
            cwd: scene.tempDir,
            home: scene.home,
          });
          refusal.tamper(scene);
          const setOn = await runRhx({
            cmd: 'npx rhx learn.terms.hook set on',
            cwd: scene.tempDir,
            home: scene.home,
          });
          return { init, setOn };
        });

        then('it exits 2 with the qualified header and the fix', () => {
          expect(out.init.code).toEqual(0);
          expect(out.setOn.code).toEqual(2);
          expect(out.setOn.stderr).toContain(refusal.header);
          expect(out.setOn.stderr).toContain(refusal.fix);
        });

        then('stdout holds no toggle output, only rhachet’s run banner', () => {
          expect(out.setOn.stdout).not.toContain('learn.terms.hook set on');
          expect(out.setOn.stdout).not.toContain('status =');
        });

        then('the stderr matches the snapshot', () => {
          expect(asFramedOutput({ text: out.setOn.stderr, scene })).toMatchSnapshot(
            `set on - refused, ${refusal.slug}`,
          );
        });
      });
    }),
  );

  given('[case8] an enabled repo whose learner stays linked', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-terms-hook-held' }),
    );

    when('[t0] a session stops with no fresh distillation on file', () => {
      const out = useThen('init, set on, then a stop', async () => {
        const init = await runRhx({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const setOn = await runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const fired = await runStop(scene);
        return { init, setOn, fired };
      });

      then('the setup ran clean', () => {
        expect(out.init.code).toEqual(0);
        expect(out.setOn.code).toEqual(0);
      });

      then('the stop is held, exit 2, with the term nudge', () => {
        expect(out.fired.code).toEqual(2);
        expect(out.fired.stderr).toContain('time again, to tend the terms');
      });

      then('the held stop matches the snapshot', () => {
        expect(asFramedOutput({ text: out.fired.stderr, scene })).toMatchSnapshot(
          'stop - learner linked, stale, held',
        );
      });
    });

    when('[t1] set off runs, then a session stops, still stale', () => {
      const out = useThen('set off, then a stop', async () => {
        const setOff = await runRhx({
          cmd: 'npx rhx learn.terms.hook set off',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const fired = await runStop(scene);
        return { setOff, fired };
      });

      then('set off exits 0, and the stop passes: exit 0, no stderr', () => {
        // the hook stays declared; the opt-in is the state, so its absence passes the stop
        expect(out.setOff.code).toEqual(0);
        expect(out.fired.code).toEqual(0);
        expect(out.fired.stderr).toEqual('');
      });

      then('the passed stop matches the snapshot', () => {
        expect({
          stdout: asFramedOutput({ text: out.fired.stdout, scene }),
          stderr: asFramedOutput({ text: out.fired.stderr, scene }),
        }).toMatchSnapshot('stop - set off, passes');
      });
    });
  });

  given('[case9] an enabled repo with a legacy copy of the hook in its settings', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-terms-hook-hand-copy' }),
    );

    when('[t0] get, then set off, run over the legacy copy', () => {
      const out = useThen('init, set on, seed a legacy copy, then get and set off', async () => {
        const init = await runRhx({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const setOn = await runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        });

        // a legacy copy, as an older toggle or a human left it, under the learner's own author
        const settings = JSON.parse(fs.readFileSync(asRepoLayerPath(scene), 'utf8')) as {
          hooks?: Record<string, unknown[]>;
        };
        const handCopy = {
          matcher: '*',
          hooks: [
            {
              type: 'command',
              command: './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
              timeout: 5,
              author: 'repo=bhrain/role=learner',
            },
          ],
        };
        fs.writeFileSync(
          asRepoLayerPath(scene),
          JSON.stringify(
            {
              ...settings,
              hooks: {
                ...settings.hooks,
                Stop: [...(settings.hooks?.Stop ?? []), handCopy],
              },
            },
            null,
            2,
          ),
        );

        const get = await runRhx({
          cmd: 'npx rhx learn.terms.hook get',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const setOff = await runRhx({
          cmd: 'npx rhx learn.terms.hook set off',
          cwd: scene.tempDir,
          home: scene.home,
        });
        return {
          init,
          setOn,
          get,
          setOff,
          commandsLeft: getTermsHookCommandsAnyAuthor(scene),
        };
      });

      then('the setup ran clean', () => {
        expect(out.init.code).toEqual(0);
        expect(out.setOn.code).toEqual(0);
      });

      then('get reports enabled and names the legacy copy as drift, with its repair', () => {
        expect(out.get.code).toEqual(0);
        expect(out.get.stdout).toContain('status = enabled');
        expect(out.get.stdout).toContain(
          'drift = an entry of the legacy toggle in .claude/settings.of.repo.json; any set or del clears the drift',
        );
      });

      then('set off removes the state and the legacy copy, and names it', () => {
        expect(out.setOff.code).toEqual(0);
        expect(out.setOff.stdout).toContain('status = disabled (removed)');
        expect(out.setOff.stdout).toContain(
          'also removed = an entry of the legacy toggle',
        );
        expect(out.setOff.stdout).toContain('└─ by repo=bhrain/role=learner');
        expect(out.commandsLeft).toEqual([]);
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the get output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${out.get.stdout}${out.get.stderr}`, scene }),
        ).toMatchSnapshot('get - enabled, a legacy copy as drift');
      });

      then('the set off output matches the snapshot', () => {
        expect(
          asFramedOutput({ text: `${out.setOff.stdout}${out.setOff.stderr}`, scene }),
        ).toMatchSnapshot('set off - removed, a legacy copy too');
      });
    });
  });

  given('[case10] an enabled repo whose learner link is removed by hand, with no re-sync', () => {
    const scene = useBeforeAll(async () =>
      genScene({ slug: 'learner-terms-hook-link-gone' }),
    );

    when('[t0] the link is removed by hand, and a session stops', () => {
      // a hand removal is the stale window: the manifest still holds the declared rule, and
      //   the state still says on, but the skill the rule names is gone from the seat
      const out = useThen('init, set on, rm the link, then a stop', async () => {
        const init = await runRhx({
          cmd: 'npx rhx init --roles learner --hooks',
          cwd: scene.tempDir,
          home: scene.home,
        });
        const setOn = await runRhx({
          cmd: 'npx rhx learn.terms.hook set on',
          cwd: scene.tempDir,
          home: scene.home,
        });
        fs.rmSync(path.join(scene.tempDir, '.agent', 'repo=bhrain', 'role=learner'), {
          recursive: true,
          force: true,
        });
        const commands = getManifestTermsCommands(scene);
        const fired = await runStop(scene);
        return { init, setOn, commands, stateFound: isStateFound(scene), fired };
      });

      then('the stale window is real: the rule and the state outlive the link', () => {
        expect(out.init.code).toEqual(0);
        expect(out.setOn.code).toEqual(0);
        expect(out.commands).toHaveLength(1);
        expect(out.stateFound).toEqual(true);
      });

      then('the stop is held loud, and names the skill and the fix', () => {
        // rhachet runs a vanished rule as declared, so a guard never fails open; the rule's rhx
        //   finds no skill and exits 2. a shell guard on the command would make the rule foreign
        //   and boot node at every stop, so the skip belongs in rhachet's dispatcher (F069)
        expect(out.fired.code).toEqual(2);
        expect(out.fired.stderr).toContain('no skill "learn.domain.terms" found in any linked role');
        expect(out.fired.stderr).toContain('npx rhachet roles link');
        expect(`${out.fired.stdout}${out.fired.stderr}`).not.toContain('distill');
      });

      then('the whole loud stop matches the snapshot, the dispatch tail masked', () => {
        // every line is snapped; only rhachet's debug tail (the json input blob and the `[args]`
        //   line) is masked to a named token, since those bytes are rhachet's, named in a reseed
        const stderrMasked = asDispatcherMetadataMasked({ text: out.fired.stderr });
        expect(out.fired.code).toEqual(2);
        expect(stderrMasked).toContain('$DISPATCH_INPUT');
        expect(stderrMasked).toContain('$DISPATCH_ARGS');
        // the mask hides the bytes from the snapshot, never from the test: the `[args]` line still
        //   pins which skill the dispatcher ran, and when
        expect(
          out.fired.stderr
            .replace(/\x1b\[[0-9;]*m/g, '')
            .split('\n')
            .filter((line) => line.includes('[args]')),
        ).toEqual(['[args] run,--skill,learn.domain.terms,--when,hook.onStop']);
        expect({
          stdout: asFramedOutput({ text: out.fired.stdout, scene }),
          stderr: asFramedOutput({ text: stderrMasked, scene }),
        }).toMatchSnapshot('stop - learner link gone by hand, dispatch tail masked');
      });
    });
  });
});
