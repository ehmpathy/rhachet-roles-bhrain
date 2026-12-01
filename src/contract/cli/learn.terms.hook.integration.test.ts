import { MalfunctionError } from 'helpful-errors';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { getAllHookDispatchRules } from '@src/.test/infra/getAllHookDispatchRules';
import { getDomainTermsPaths } from '@src/domain.operations/learn/getDomainTermsPaths';
import { TERMS_HOOK_STATE_PATH_SHOWN } from '@src/domain.operations/learn/termsHook/getOneTermsHookState';
import { TERMS_HOOK_DECLARED } from '@src/domain.operations/learn/termsHook/TERMS_HOOK_DECLARED';

import { spawn, spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * .what = integration clamps for `rhx learn.terms.hook get | set on | set off | del`
 * .why = the learner declares its Stop hook on the role, and the toggle writes only the opt-in
 *        state the hook reads (fulcrum F063). so each verb is driven through the real skill
 *        wrapper, in a fixture repo the real rhachet cli lays out, re-syncs, and derives; the
 *        clamps prove the hook reaches every seat that holds the learner, and stays silent until
 *        a clone opts in
 *
 * .note = the wrapper imports this package's built cli subpath through a selflink, so this
 *         suite reads a built dist, as ci builds before it
 * .note = a settings entry that runs the term hook is a legacy copy, which an older toggle
 *         wrote; every write removes it under rhachet's hold on the file, so the hold clamps
 *         below seed one to drive that path
 */
const REPO_ROOT: string = path.join(__dirname, '..', '..', '..');
const WRAPPER: string = path.join(
  REPO_ROOT,
  'src/domain.roles/learner/skills/learn.terms.hook.sh',
);
const HOOK_SHELL: string = path.join(
  REPO_ROOT,
  'src/domain.roles/learner/skills/learn.domain.terms.sh',
);
const RHACHET_BIN: string = path.join(
  REPO_ROOT,
  'node_modules',
  '.bin',
  'rhachet',
);
const DISPATCHER: string = path.join(
  REPO_ROOT,
  'node_modules',
  'rhachet',
  'bin',
  'hooks.dispatch.sh',
);
/**
 * .what = the packages each fixture links into its node_modules
 * .why = rhachet syncs hooks only into a brain an installed `rhachet-brains-*` package supplies
 *        a hooks adapter for; with no brain package, `init --hooks` writes and prunes naught,
 *        and every survival clamp below would pass for want of a sync
 */
const FIXTURE_PACKAGES: Record<string, string> = {
  'rhachet-roles-bhrain': REPO_ROOT,
  'rhachet-brains-anthropic': path.join(
    REPO_ROOT,
    'node_modules',
    'rhachet-brains-anthropic',
  ),
};
const RHX_BIN: string = path.join(REPO_ROOT, 'node_modules', '.bin', 'rhx');
const AUTHOR_OF_ROLE = 'repo=bhrain/role=learner';

// a manifest line no sync writes; only a real rewrite of the manifest drops it
const LINE_OF_MANIFEST_PLANTED =
  '# planted by the case3 fixture, never by a sync';

/**
 * .what = run one command in a fixture, with HOME at the fixture's own home
 * .why = rhachet links the grove layer to $HOME/.claude/settings.json; a temp home keeps the
 *        host's settings out of reach
 */
const run = (input: {
  cmd: string;
  args: string[];
  cwd: string;
  home: string;
  timeoutMs?: number;
  stdin?: string;
  pathPrefix?: string;
}): { stdout: string; stderr: string; exitCode: number | null } => {
  const env: NodeJS.ProcessEnv = { ...process.env, HOME: input.home };
  delete env.CLAUDE_CONFIG_DIR;
  if (input.pathPrefix) env.PATH = `${input.pathPrefix}:${process.env.PATH}`;
  const result = spawnSync(input.cmd, input.args, {
    cwd: input.cwd,
    encoding: 'utf-8',
    env,
    timeout: input.timeoutMs,
    input: input.stdin,
  });
  return {
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.status,
  };
};

/**
 * .what = an output with its ansi color codes removed
 * .why = the face colors its nudge for a terminal; a snapshot pins the words a human reads,
 *        never the escape bytes around them
 */
const ANSI_COLOR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');
const asAnsiStripped = (input: { text: string }): string =>
  input.text.replace(ANSI_COLOR, '');

/**
 * .what = run the toggle skill wrapper in a fixture
 */
const runToggle = (input: {
  scene: { repo: string; home: string };
  args: string[];
}) =>
  run({
    cmd: '/bin/bash',
    args: [WRAPPER, ...input.args],
    cwd: input.scene.repo,
    home: input.scene.home,
  });

/**
 * .what = run the toggle skill wrapper in a fixture as a child process, and await its close
 * .why = two toggles at once must truly overlap, which a sync spawn cannot do
 */
const runToggleChild = (input: {
  scene: { repo: string; home: string };
  args: string[];
}): Promise<{ stdout: string; stderr: string; exitCode: number | null }> =>
  new Promise((done) => {
    const child = spawn('/bin/bash', [WRAPPER, ...input.args], {
      cwd: input.scene.repo,
      env: { ...process.env, HOME: input.scene.home },
    });
    const stdout: string[] = [];
    const stderr: string[] = [];
    child.stdout.on('data', (chunk) => stdout.push(String(chunk)));
    child.stderr.on('data', (chunk) => stderr.push(String(chunk)));
    child.on('close', (code) =>
      done({
        stdout: stdout.join(''),
        stderr: stderr.join(''),
        exitCode: code,
      }),
    );
  });

/**
 * .what = a git-backed temp repo with the learner linked, plus a temp home with an empty grove
 * .why = the shape `init.claude.status-line.survives-layout` proved: a role dir under
 *        `.agent/` makes rhachet treat the role as linked, and a selflink serves this package
 */
const genFixture = (input: {
  slug: string;
  layout: 'split' | 'old' | 'none';
}): { repo: string; home: string } => {
  const repo = genTempDir({ slug: input.slug, git: true });
  const home = genTempDir({ slug: `${input.slug}-home` });
  fs.mkdirSync(path.join(repo, 'node_modules'), { recursive: true });
  for (const [name, target] of Object.entries(FIXTURE_PACKAGES))
    fs.symlinkSync(target, path.join(repo, 'node_modules', name));
  fs.writeFileSync(
    path.join(repo, 'package.json'),
    JSON.stringify({
      name: input.slug,
      private: true,
      devDependencies: Object.fromEntries(
        Object.keys(FIXTURE_PACKAGES).map((name) => [name, '*']),
      ),
    }),
  );
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), '{}');

  // the split layout is rhachet's own, laid out by the real cli, with real role links. the
  // driver rides along because it declares hooks too, so the manifest holds more than one role
  if (input.layout === 'split') {
    const layout = run({
      cmd: RHACHET_BIN,
      args: ['init', '--roles', 'learner', 'driver', '--hooks'],
      cwd: repo,
      home,
    });
    const isHookSyncReal = !layout.stdout.includes('no changes needed');
    if (layout.exitCode === 0 && !isHookSyncReal)
      throw new MalfunctionError(
        'rhachet init --hooks synced no hook into the fixture, so no clamp here would test a sync',
        {
          slug: input.slug,
          hint: 'check that rhachet-brains-anthropic is installed; its hooks adapter is what syncs',
        },
      );
    if (layout.exitCode !== 0)
      throw new MalfunctionError('rhachet init --hooks failed in the fixture', {
        slug: input.slug,
        stderr: layout.stderr,
        hint: 'run npm run build, then rerun the suite',
      });
  }

  // the other layouts need no rhachet: a bare role dir stands in for the learner link
  if (input.layout !== 'split')
    fs.mkdirSync(path.join(repo, '.agent', 'repo=bhrain', 'role=learner'), {
      recursive: true,
    });

  // the old layout is a real .claude/settings.json
  if (input.layout === 'old') {
    fs.mkdirSync(path.join(repo, '.claude'), { recursive: true });
    fs.writeFileSync(
      path.join(repo, '.claude', 'settings.json'),
      JSON.stringify({ permissions: { allow: ['Bash(echo:*)'] } }, null, 2),
    );
  }
  return { repo, home };
};

/**
 * .what = the shape of a settings file, as far as these assertions read it
 */
type SettingsRead = {
  hooks?: Record<
    string,
    {
      matcher?: string;
      hooks: { command?: string; author?: string; [key: string]: unknown }[];
    }[]
  >;
  [key: string]: unknown;
};

/**
 * .what = a settings file of the fixture, parsed
 */
const getSettings = (input: {
  repo: string;
  file: 'settings.of.repo.json' | 'settings.json';
}): SettingsRead =>
  JSON.parse(
    fs.readFileSync(path.join(input.repo, '.claude', input.file), 'utf-8'),
  );

/**
 * .what = append legacy term hook entries, as an older toggle or a human left them
 * .why = every write removes them; the hold clamps need one present, so the write path runs
 */
const setLegacyEntries = (input: {
  repo: string;
  file: 'settings.of.repo.json' | 'settings.json';
  hooks: { [key: string]: unknown }[];
}): void => {
  const file = path.join(input.repo, '.claude', input.file);
  const settings: SettingsRead = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const settingsWithLegacy: SettingsRead = {
    ...settings,
    hooks: {
      ...settings.hooks,
      Stop: [
        ...(settings.hooks?.Stop ?? []),
        { matcher: '*', hooks: input.hooks as { command?: string }[] },
      ],
    },
  };
  fs.writeFileSync(file, JSON.stringify(settingsWithLegacy, null, 2));
};

/**
 * .what = the Stop rules of a hook dispatch manifest, or null where the manifest is absent
 * .why = rhachet >=1.54 holds each role hook in the manifest, behind one dispatcher entry per
 *        event, so a role hook's reach is read here
 */
const getManifestStopRules = (input: { manifestPath: string }) =>
  getAllHookDispatchRules({ manifestPath: input.manifestPath })?.filter(
    (rule) => rule.event === 'Stop',
  ) ?? null;

/**
 * .what = every inner Stop hook that runs the term hook
 */
const getTermsHooks = (input: {
  settings: SettingsRead;
}): { command?: string; author?: string }[] =>
  (input.settings.hooks?.Stop ?? [])
    .flatMap((block) => block.hooks)
    .filter((hook) => hook.command?.includes(TERMS_HOOK_DECLARED.fragment));

/**
 * .what = the raw bytes of the split-layout target
 */
const getSettingsRaw = (input: { repo: string }): string =>
  fs.readFileSync(
    path.join(input.repo, '.claude', 'settings.of.repo.json'),
    'utf-8',
  );

/**
 * .what = whether the fixture's opt-in state file is present
 */
const isStateFound = (input: { repo: string }): boolean =>
  fs.existsSync(path.join(input.repo, TERMS_HOOK_STATE_PATH_SHOWN));

/**
 * .what = the raw bytes a toggle may write: the settings file, and the state file or null
 * .why = a no-op must write naught; a byte compare of both, before and after, proves it
 */
const getToggleBytes = (input: {
  repo: string;
}): { settings: string; state: string | null } => {
  const statePath = path.join(input.repo, TERMS_HOOK_STATE_PATH_SHOWN);
  return {
    settings: getSettingsRaw(input),
    state: fs.existsSync(statePath)
      ? fs.readFileSync(statePath, 'utf-8')
      : null,
  };
};

/**
 * .what = rhachet's own withRepoMutex, so a clamp can hold rhachet's key from outside
 * .why = rhachet's `exports` map hides its lock, so it is loaded by its file path; a rhachet
 *        restructure that moves it fails here by name, never as a bare module fault
 */
const getRhachetRepoMutex = (): (<T>(
  input: { repoPath: string; path: string },
  logic: () => Promise<T>,
) => Promise<T>) => {
  const lockPath = path.join(
    REPO_ROOT,
    'node_modules/rhachet/dist/infra/lock/withRepoMutex.js',
  );
  if (!fs.existsSync(lockPath))
    throw new MalfunctionError(
      'rhachet no longer ships withRepoMutex at the path this clamp loads',
      {
        lockPath,
        hint: 'find where rhachet now keeps withRepoMutex (or its export, per ehmpathy/rhachet#776), then repoint this clamp and withClaudeSettingsHold',
      },
    );
  return require(lockPath).withRepoMutex;
};

/**
 * .what = start the toggle as a child while rhachet holds its key on one file, act, then release
 * .why = the hold clamps share this shape: the child must wait on the key, so what it does once
 *        the key frees is what the clamp reads
 */
const runToggleUnderRhachetHold = async (input: {
  scene: { repo: string; home: string };
  file: string;
  args: string[];
  whileHeld: () => unknown;
  holdMs: number;
}): Promise<{
  whileHeld: unknown;
  stdoutWhileHeld: string;
  exitCode: number | null;
  stdout: string;
  stderr: string;
}> => {
  const withRepoMutex = getRhachetRepoMutex();
  const held = await withRepoMutex(
    { repoPath: input.scene.repo, path: input.file },
    async () => {
      const child = spawn('/bin/bash', [WRAPPER, ...input.args], {
        cwd: input.scene.repo,
        env: { ...process.env, HOME: input.scene.home },
      });
      const chunksOut: string[] = [];
      const chunks: string[] = [];
      child.stdout.on('data', (chunk) => chunksOut.push(String(chunk)));
      child.stderr.on('data', (chunk) => chunks.push(String(chunk)));
      const exited = new Promise<number | null>((done) =>
        child.on('close', (code) => done(code)),
      );
      await new Promise((done) => setTimeout(done, input.holdMs));
      return {
        whileHeld: input.whileHeld(),
        stdoutWhileHeld: chunksOut.join(''),
        exited,
        chunksOut,
        chunks,
      };
    },
  );
  // bound the wait: a child that hangs past the release fails loud, never stalls the suite
  let timer: NodeJS.Timeout | undefined; // .note = deliberate mutation, so the bound is cleared
  const exitCode = await Promise.race([
    held.exited,
    new Promise<never>((_, fail) => {
      timer = setTimeout(
        () =>
          fail(
            new MalfunctionError(
              'the toggle did not exit within 60s of the release',
              {
                args: input.args,
                hint: 'a hang here means the hold never freed; read the stderr',
              },
            ),
          ),
        60000,
      );
    }),
  ]).finally(() => clearTimeout(timer));
  return {
    whileHeld: held.whileHeld,
    stdoutWhileHeld: held.stdoutWhileHeld,
    exitCode,
    stdout: held.chunksOut.join(''),
    stderr: held.chunks.join(''),
  };
};

describe('learn.terms.hook.integration', () => {
  given('[case1] a split-layout repo with the learner linked', () => {
    const scene = useBeforeAll(async () =>
      genFixture({ slug: 'terms-hook-case1', layout: 'split' }),
    );

    when('[t0] the layout is laid out by rhachet', () => {
      // .note = wrapped in an object: useBeforeAll proxies its value, and a proxied array
      //         loses its methods
      const out = useBeforeAll(async () => ({
        rules: getManifestStopRules({
          manifestPath: path.join(
            scene.repo,
            '.claude',
            'hooks.dispatch.manifest',
          ),
        }),
      }));

      then(
        'the manifest holds the learner Stop hook, declared by the role',
        () => {
          const rules = (out.rules ?? []).filter(
            (rule) => rule.author === AUTHOR_OF_ROLE,
          );
          expect(rules).toEqual([
            expect.objectContaining({
              command:
                './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
              timeoutSeconds: 5,
            }),
          ]);
        },
      );

      then('the settings hold no term hook entry', () => {
        expect(
          getTermsHooks({
            settings: getSettings({
              repo: scene.repo,
              file: 'settings.of.repo.json',
            }),
          }),
        ).toEqual([]);
      });

      then('the learner Stop rules match the snapshot', () => {
        expect(
          (out.rules ?? []).filter((rule) => rule.author === AUTHOR_OF_ROLE),
        ).toMatchSnapshot('derived - the repo that holds the learner');
      });
    });

    when('[t1] get runs before any set on', () => {
      const out = useBeforeAll(async () => {
        const before = getSettingsRaw(scene);
        const result = runToggle({ scene, args: ['get'] });
        return { ...result, before, after: getSettingsRaw(scene) };
      });

      then('it exits 0 and reports disabled', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = disabled');
        expect(out.stdout).toContain(
          `state = ${TERMS_HOOK_STATE_PATH_SHOWN} (absent)`,
        );
        expect(out.stdout).toContain('rhx learn.terms.hook set on');
      });

      then(
        'the settings file is byte-identical and no state is written',
        () => {
          expect(out.after).toEqual(out.before);
          expect(isStateFound(scene)).toEqual(false);
        },
      );

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('get - disabled');
      });
    });

    when('[t2] set on runs', () => {
      const out = useBeforeAll(async () => {
        const before = getSettingsRaw(scene);
        const result = runToggle({ scene, args: ['set', 'on'] });
        return { ...result, before, after: getSettingsRaw(scene) };
      });

      then('it exits 0 and reports enabled (added)', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = enabled (added)');
      });

      then('the state file is written, in a .meter git ignores', () => {
        expect(isStateFound(scene)).toEqual(true);
        expect(
          fs.readFileSync(
            path.join(scene.repo, '.meter', '.gitignore'),
            'utf-8',
          ),
        ).toEqual('*\n');
        const status = spawnSync('git', ['status', '--porcelain', '.meter'], {
          cwd: scene.repo,
          encoding: 'utf-8',
        });
        expect(status.stdout).toEqual('');
      });

      then('the settings file is byte-identical', () => {
        expect(out.after).toEqual(out.before);
      });

      then('stdout says the state is this clone own, never a commit', () => {
        expect(out.stdout).toContain(
          'scope = this clone only; .meter is gitignored, so each clone opts itself in',
        );
        expect(out.stdout).not.toContain('share it');
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('set on - added');
      });
    });

    when('[t3] get runs after set on', () => {
      const out = useBeforeAll(async () => runToggle({ scene, args: ['get'] }));

      then('it reports enabled, the hook, and whose stops it reaches', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = enabled');
        expect(out.stdout).toContain(
          'reaches = every seat enrolled via rhx enroll that holds the learner, the repo actor and each peer',
        );
        // on the split layout a plain claude reads the human's settings, never the repo's
        expect(out.stdout).toContain(
          'plain claude = not reached; with .claude split per actor, it reads no repo settings',
        );
        expect(out.stdout).toContain('takes effect = at the next stop');
        expect(out.stdout).not.toContain('drift');
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('get - enabled');
      });
    });

    when('[t4] set on runs again', () => {
      const out = useBeforeAll(async () => {
        const before = getToggleBytes(scene);
        const result = runToggle({ scene, args: ['set', 'on'] });
        return { ...result, before, after: getToggleBytes(scene) };
      });

      then('it reports already enabled', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = already enabled');
        expect(isStateFound(scene)).toEqual(true);
      });

      then('the no-op writes naught: settings and state byte-identical', () => {
        expect(out.after).toEqual(out.before);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('set on - already enabled');
      });
    });

    when('[t5] set off runs', () => {
      const out = useBeforeAll(async () =>
        runToggle({ scene, args: ['set', 'off'] }),
      );

      then('it reports disabled (removed) and the state file is gone', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = disabled (removed)');
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('set off - removed');
      });
    });

    when('[t6] set off runs again', () => {
      const out = useBeforeAll(async () => {
        const before = getToggleBytes(scene);
        const result = runToggle({ scene, args: ['set', 'off'] });
        return { ...result, before, after: getToggleBytes(scene) };
      });

      then('it reports already disabled', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = already disabled');
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the no-op writes naught: settings and state byte-identical', () => {
        expect(out.after).toEqual(out.before);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('set off - already disabled');
      });
    });

    when('[t7] set on runs, then del, the alias of set off', () => {
      const out = useBeforeAll(async () => ({
        on: runToggle({ scene, args: ['set', 'on'] }),
        del: runToggle({ scene, args: ['del'] }),
      }));

      then('del reports disabled (removed), as set off does', () => {
        expect(out.on.exitCode).toEqual(0);
        expect(out.del.exitCode).toEqual(0);
        expect(out.del.stdout).toContain('📜 learn.terms.hook del');
        expect(out.del.stdout).toContain('status = disabled (removed)');
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.del.stdout).toMatchSnapshot('del - removed');
      });
    });

    when('[t8] del runs again', () => {
      const out = useBeforeAll(async () => {
        const before = getToggleBytes(scene);
        const result = runToggle({ scene, args: ['del'] });
        return { ...result, before, after: getToggleBytes(scene) };
      });

      then('it reports already disabled', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = already disabled');
      });

      then('the no-op writes naught: settings and state byte-identical', () => {
        expect(out.after).toEqual(out.before);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('del - already disabled');
      });
    });

    when('[t9] get runs through the documented entry, rhx', () => {
      // the other steps exec the wrapper; this one proves rhx finds and dispatches the skill
      // in a repo where rhachet linked the learner
      const out = useBeforeAll(async () =>
        run({
          cmd: RHX_BIN,
          args: ['learn.terms.hook', 'get'],
          cwd: scene.repo,
          home: scene.home,
        }),
      );

      then('it exits 0 and reports disabled', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('📜 learn.terms.hook get');
        expect(out.stdout).toContain('status = disabled');
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('get - via rhx');
      });
    });
  });

  given('[case2] a repo with the learner linked and no .claude dir', () => {
    const scene = useBeforeAll(async () =>
      genFixture({ slug: 'terms-hook-case2', layout: 'none' }),
    );

    when('[t0] get runs on a repo that never asked (vision case=8)', () => {
      const out = useBeforeAll(async () => ({
        ...runToggle({ scene, args: ['get'] }),
        claudeDirFound: fs.existsSync(path.join(scene.repo, '.claude')),
        meterDirFound: fs.existsSync(path.join(scene.repo, '.meter')),
      }));

      then('it exits 0, disabled, and creates naught', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = disabled');
        expect(out.claudeDirFound).toEqual(false);
        expect(out.meterDirFound).toEqual(false);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('get - disabled, no file');
      });
    });

    when('[t1] set off runs', () => {
      const out = useBeforeAll(async () => ({
        ...runToggle({ scene, args: ['set', 'off'] }),
        claudeDirFound: fs.existsSync(path.join(scene.repo, '.claude')),
        meterDirFound: fs.existsSync(path.join(scene.repo, '.meter')),
        rhachetLocksDirFound: fs.existsSync(
          path.join(scene.repo, '.agent', '.actors', '.locks'),
        ),
        stateHoldDirFound: fs.existsSync(
          path.join(
            scene.repo,
            '.agent',
            '.cache',
            'repo=bhrain',
            'role=learner',
            'skill=learn.terms.hook',
            'locks',
          ),
        ),
        stateFound: isStateFound(scene),
      }));

      then('it exits 0, already disabled, and creates naught', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = already disabled');
        expect(out.claudeDirFound).toEqual(false);
        expect(out.meterDirFound).toEqual(false);
      });

      then(
        'the no-op takes the state hold, but writes no state and takes no settings lock',
        () => {
          // every set reads the state under its own hold, so the hold's dir appears; the
          //   settings lock of rhachet (.agent/.actors/.locks) is for a settings write alone
          expect(out.stateHoldDirFound).toEqual(true);
          expect(out.rhachetLocksDirFound).toEqual(false);
          expect(out.stateFound).toEqual(false);
        },
      );

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot(
          'set off - already disabled, no file',
        );
      });
    });

    when('[t2] set on runs', () => {
      const out = useBeforeAll(async () => ({
        ...runToggle({ scene, args: ['set', 'on'] }),
        claudeDirFound: fs.existsSync(path.join(scene.repo, '.claude')),
      }));

      then('it exits 0 and reports added, with no stderr', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = enabled (added)');
        expect(out.stderr).toEqual('');
      });

      then('it writes the state alone, and no .claude dir', () => {
        expect(isStateFound(scene)).toEqual(true);
        expect(out.claudeDirFound).toEqual(false);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('set on - added, no settings file');
      });
    });
  });

  given('[case3] an enabled repo that rhachet re-syncs and derives', () => {
    // the bet of fulcrum F063: a role hook reaches every actor that holds the role, where a
    // toggle-written settings entry reached none but the repo actor under rhachet >=1.54
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case3', layout: 'split' });
      const setOn = runToggle({ scene: fixture, args: ['set', 'on'] });
      if (setOn.exitCode !== 0)
        throw new MalfunctionError('set on failed in the case3 fixture', {
          stderr: setOn.stderr,
          hint: 'run npm run build, then rerun the suite',
        });

      // two peer actors, as `rhx enroll` leaves them on disk: one holds the learner, one not
      const asPeerDir = (hash: string): string =>
        path.join(fixture.repo, '.agent', '.actors', `actor.via.hash=${hash}`);
      for (const [hash, roles] of [
        ['1a1a1a1a', ['learner']],
        ['2b2b2b2b', ['driver']],
      ] as const) {
        fs.mkdirSync(asPeerDir(hash), { recursive: true });
        fs.writeFileSync(
          path.join(asPeerDir(hash), 'actor.json'),
          JSON.stringify({ schemaVersion: 1, brain: 'claude', roles }),
        );
      }

      // the manifest one peer's sessions dispatch from
      const asPeerManifest = (input: { hash: string }): string =>
        path.join(
          asPeerDir(input.hash),
          'brain',
          '.claude',
          'hooks.dispatch.manifest',
        );
      return { ...fixture, asPeerManifest };
    });

    /**
     * .what = stop a peer's session, as claude does: the real dispatcher, on its own manifest
     * .why = the wish's promise is about sessions: a stale stop is held, a fresh one rests, an
     *        unopted clone is never held. so the clamp runs what the session runs
     */
    const runPeerStop = (input: { hash: string }) =>
      run({
        cmd: '/bin/bash',
        args: [DISPATCHER, scene.asPeerManifest(input), 'Stop'],
        cwd: scene.repo,
        home: scene.home,
        stdin: '{}',
        timeoutMs: 60000,
      });

    when(
      '[t0] rhachet init --hooks re-syncs the roles and derives the peers',
      () => {
        const out = useBeforeAll(async () => {
          // plant a line no sync writes, so only a real rewrite of the manifest drops it
          const manifestPath = path.join(
            scene.repo,
            '.claude',
            'hooks.dispatch.manifest',
          );
          fs.appendFileSync(manifestPath, `${LINE_OF_MANIFEST_PLANTED}\n`);
          const plantedBefore = fs
            .readFileSync(manifestPath, 'utf-8')
            .includes(LINE_OF_MANIFEST_PLANTED);
          const result = run({
            cmd: RHACHET_BIN,
            args: ['init', '--hooks'],
            cwd: scene.repo,
            home: scene.home,
          });
          return {
            ...result,
            plantedBefore,
            manifestAfter: fs.readFileSync(manifestPath, 'utf-8'),
            get: runToggle({ scene, args: ['get'] }),
            rules: getManifestStopRules({ manifestPath }),
          };
        });

        then('it exits 0', () => {
          expect(out.exitCode).toEqual(0);
        });

        then(
          'the re-synced manifest holds both the learner hook and the driver hooks the sync owns',
          () => {
            const authors = (out.rules ?? []).map((rule) => rule.author);
            expect(authors).toContain(AUTHOR_OF_ROLE);
            expect(authors).toContain('repo=bhrain/role=driver');
          },
        );

        then(
          'the re-sync rewrote the manifest: the planted line is gone',
          () => {
            expect(out.plantedBefore).toEqual(true);
            expect(out.manifestAfter).not.toContain(LINE_OF_MANIFEST_PLANTED);
          },
        );

        then(
          'get still reports enabled; the state is the toggle own, never the sync',
          () => {
            expect(out.get.stdout).toContain('status = enabled');
          },
        );

        then('the get stdout matches the snapshot', () => {
          expect(out.get.stdout).toMatchSnapshot(
            'get - enabled, after a re-sync',
          );
        });
      },
    );

    when('[t1] a peer actor that holds the learner is derived', () => {
      const out = useBeforeAll(async () => ({
        rules: getManifestStopRules({
          manifestPath: scene.asPeerManifest({ hash: '1a1a1a1a' }),
        }),
      }));

      then('its manifest holds the learner Stop hook', () => {
        expect(out.rules).not.toEqual(null);
        expect(
          (out.rules ?? [])
            .filter((rule) => rule.author === AUTHOR_OF_ROLE)
            .map((rule) => rule.command),
        ).toEqual([
          './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
        ]);
      });

      then('the learner Stop rules match the snapshot', () => {
        expect(
          (out.rules ?? []).filter((rule) => rule.author === AUTHOR_OF_ROLE),
        ).toMatchSnapshot('derived - a peer that holds the learner');
      });
    });

    when('[t2] a peer actor without the learner is derived', () => {
      const out = useBeforeAll(async () => ({
        rules: getManifestStopRules({
          manifestPath: scene.asPeerManifest({ hash: '2b2b2b2b' }),
        }),
      }));

      then('its manifest holds no learner rule', () => {
        expect(
          (out.rules ?? []).filter((rule) => rule.author === AUTHOR_OF_ROLE),
        ).toEqual([]);
      });

      then('the learner Stop rules match the snapshot', () => {
        expect(
          (out.rules ?? []).filter((rule) => rule.author === AUTHOR_OF_ROLE),
        ).toMatchSnapshot('derived - a peer without the learner');
      });
    });

    when('[t3] the learner peer stops with a stale distillation', () => {
      // the nudge is what the held session sees, so it is snapped here, words only: a copy
      //   edit to the face moves this snap too, and the reviewer of that edit sees it land
      const out = useBeforeAll(async () => ({
        first: runPeerStop({ hash: '1a1a1a1a' }),
        second: runPeerStop({ hash: '1a1a1a1a' }),
      }));

      then('its stop is held, exit 2, with the term nudge', () => {
        expect(out.first.exitCode).toEqual(2);
        expect(out.first.stderr).toContain('time again, to tend the terms');
      });

      then(
        'the hold has no bound: each stop with no fresh distill is held again',
        () => {
          expect(out.second.exitCode).toEqual(2);
          expect(out.second.stderr).toContain('time again, to tend the terms');
        },
      );

      then('the held stop matches the snapshot', () => {
        expect({
          stdout: asAnsiStripped({ text: out.first.stdout }),
          stderr: asAnsiStripped({ text: out.first.stderr }),
        }).toMatchSnapshot('peer stop - stale, held');
      });
    });

    when('[t4] the learner peer stops with a fresh distillation', () => {
      const out = useBeforeAll(async () => {
        const sentinel = path.join(
          scene.repo,
          getDomainTermsPaths().progressPath,
        );
        fs.mkdirSync(path.dirname(sentinel), { recursive: true });
        fs.writeFileSync(
          sentinel,
          '## round\n\nno new terms this round — all names decomposed to sanctioned verbs.',
        );
        return runPeerStop({ hash: '1a1a1a1a' });
      });

      then('its stop rests, exit 0, with no stderr', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stderr).toEqual('');
      });

      then('the rested stop matches the snapshot', () => {
        expect({
          stdout: asAnsiStripped({ text: out.stdout }),
          stderr: asAnsiStripped({ text: out.stderr }),
        }).toMatchSnapshot('peer stop - fresh, rests');
      });
    });

    when('[t5] set off runs, and the learner peer stops stale again', () => {
      const out = useBeforeAll(async () => {
        const setOff = runToggle({ scene, args: ['set', 'off'] });
        fs.rmSync(path.join(scene.repo, getDomainTermsPaths().progressPath), {
          force: true,
        });
        return { setOff, stop: runPeerStop({ hash: '1a1a1a1a' }) };
      });

      then('set off exits 0', () => {
        expect(out.setOff.exitCode).toEqual(0);
      });

      then(
        'the stop passes, exit 0, no stderr: the opt-in is the state',
        () => {
          expect(out.stop.exitCode).toEqual(0);
          expect(out.stop.stderr).toEqual('');
        },
      );

      then('the passed stop matches the snapshot', () => {
        expect({
          stdout: asAnsiStripped({ text: out.stop.stdout }),
          stderr: asAnsiStripped({ text: out.stop.stderr }),
        }).toMatchSnapshot('peer stop - set off, passes');
      });
    });
  });

  given('[case5] legacy copies of the hook in the settings', () => {
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case5', layout: 'old' });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.json',
        hooks: [
          {
            type: 'command',
            command:
              './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
            timeout: 5,
            author: 'repo=bhrain/role=learner',
          },
          {
            type: 'command',
            command: './node_modules/.bin/rhx route.drive --when hook.onStop',
            timeout: 60,
            author: 'repo=bhrain/role=driver',
          },
        ],
      });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.json',
        hooks: [{ ...TERMS_HOOK_DECLARED.hook, timeout: 30 }],
      });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.json',
        hooks: [
          {
            type: 'command',
            command: 'npx rhx learn.domain.terms --when hook.onStop',
          },
        ],
      });
      return fixture;
    });

    when('[t0] get runs', () => {
      const out = useBeforeAll(async () => runToggle({ scene, args: ['get'] }));

      then('it reports disabled and names the legacy drift', () => {
        expect(out.stdout).toContain('status = disabled');
        expect(out.stdout).toContain(
          'drift = 3 entries of the legacy toggle in .claude/settings.json; any set or del clears the drift',
        );
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('get - disabled, with legacy drift');
      });
    });

    when('[t1] set on runs', () => {
      const out = useBeforeAll(async () => {
        const result = runToggle({ scene, args: ['set', 'on'] });
        return {
          ...result,
          after: getSettings({ repo: scene.repo, file: 'settings.json' }),
        };
      });

      then('every legacy copy is removed, whatever the author or body', () => {
        expect(out.exitCode).toEqual(0);
        expect(getTermsHooks({ settings: out.after })).toEqual([]);
      });

      then('the state is written', () => {
        expect(isStateFound(scene)).toEqual(true);
      });

      then('the other Stop hook and the other keys are kept', () => {
        expect(out.after.hooks?.Stop).toEqual([
          {
            matcher: '*',
            hooks: [
              expect.objectContaining({ author: 'repo=bhrain/role=driver' }),
            ],
          },
        ]);
        expect(out.after.permissions).toEqual({ allow: ['Bash(echo:*)'] });
      });

      then(
        'stdout counts the legacy entries and names each author once',
        () => {
          expect(out.stdout).toContain(
            [
              'also removed = 3 entries of the legacy toggle, from .claude/settings.json',
              '   │  ├─ by repo=bhrain/role=learner',
              `   │  ├─ by ${TERMS_HOOK_DECLARED.author}`,
              '   │  └─ with no author',
            ].join('\n'),
          );
        },
      );

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('set on - added, legacy removed');
      });
    });

    when('[t2] get runs after the repair', () => {
      const out = useBeforeAll(async () => runToggle({ scene, args: ['get'] }));

      then('it reports enabled with no drift', () => {
        expect(out.stdout).toContain('status = enabled');
        expect(out.stdout).not.toContain('drift');
      });

      then('its render matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('get - enabled, repaired');
      });
    });

    when('[t3] set off runs over three fresh legacy copies', () => {
      const out = useBeforeAll(async () => {
        // the same three copies as the scene, planted again after the repair
        setLegacyEntries({
          repo: scene.repo,
          file: 'settings.json',
          hooks: [
            {
              type: 'command',
              command:
                './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
              timeout: 5,
              author: 'repo=bhrain/role=learner',
            },
            { ...TERMS_HOOK_DECLARED.hook, timeout: 30 },
            {
              type: 'command',
              command: 'npx rhx learn.domain.terms --when hook.onStop',
            },
          ],
        });
        const result = runToggle({ scene, args: ['set', 'off'] });
        return {
          ...result,
          after: getSettings({ repo: scene.repo, file: 'settings.json' }),
        };
      });

      then('every copy is removed, and the state with them', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = disabled (removed)');
        expect(getTermsHooks({ settings: out.after })).toEqual([]);
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the other Stop hook and the other keys are kept', () => {
        expect(out.after.hooks?.Stop).toEqual([
          {
            matcher: '*',
            hooks: [
              expect.objectContaining({ author: 'repo=bhrain/role=driver' }),
            ],
          },
        ]);
        expect(out.after.permissions).toEqual({ allow: ['Bash(echo:*)'] });
      });

      then('stdout counts the copies and names each author once', () => {
        expect(out.stdout).toContain(
          [
            'also removed = 3 entries of the legacy toggle, from .claude/settings.json',
            '   │  ├─ by repo=bhrain/role=learner',
            `   │  ├─ by ${TERMS_HOOK_DECLARED.author}`,
            '   │  └─ with no author',
          ].join('\n'),
        );
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot(
          'set off - removed, three legacy copies',
        );
      });
    });
  });

  given('[case14] one legacy copy of the hook', () => {
    // the drift leaf reads `an entry` for one and `N entries` for more; case5 drives the
    //   plural, so this case drives the singular through the cli
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case14', layout: 'old' });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.json',
        hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
      });
      return fixture;
    });

    when('[t0] get runs', () => {
      const out = useBeforeAll(async () => runToggle({ scene, args: ['get'] }));

      then('it names a drift of one entry', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('drift = an entry of the legacy toggle');
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('get - a legacy drift of one');
      });
    });

    when('[t1] set off runs', () => {
      const out = useBeforeAll(async () => ({
        ...runToggle({ scene, args: ['set', 'off'] }),
        after: getSettings({ repo: scene.repo, file: 'settings.json' }),
      }));

      then(
        'it removes the legacy entry, though the state was already off',
        () => {
          expect(out.exitCode).toEqual(0);
          expect(out.stdout).toContain('status = already disabled');
          expect(out.stdout).toContain(
            'also removed = an entry of the legacy toggle',
          );
          expect(getTermsHooks({ settings: out.after })).toEqual([]);
        },
      );

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot(
          'set off - already disabled, legacy removed',
        );
      });
    });

    when('[t2] set on runs over the old layout', () => {
      const out = useBeforeAll(async () =>
        runToggle({ scene, args: ['set', 'on'] }),
      );

      then(
        'it reaches every session in the repo, with no plain-claude caveat',
        () => {
          // the old layout's settings.json is every session's project layer, plain claude too
          expect(out.exitCode).toEqual(0);
          expect(out.stdout).toContain(
            'reaches = every claude session in this repo, while the learner is linked',
          );
          expect(out.stdout).not.toContain('plain claude');
        },
      );

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('set on - old layout');
      });
    });
  });

  given('[case20] a legacy copy over the split layout', () => {
    // case14 and case19 drive the legacy paths over the old layout; the split layout is
    //   rhachet's default, and its drift path and reach lines render different bytes
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({
        slug: 'terms-hook-case20',
        layout: 'split',
      });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.of.repo.json',
        hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
      });
      return fixture;
    });

    when('[t0] get runs while disabled', () => {
      const out = useBeforeAll(async () => runToggle({ scene, args: ['get'] }));

      then('it names the drift at the split settings path', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('drift = an entry of the legacy toggle');
        expect(out.stdout).toContain('settings.of.repo.json');
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot(
          'get - split layout, disabled, a legacy drift',
        );
      });
    });

    when('[t1] set on runs while already enabled', () => {
      const out = useBeforeAll(async () => {
        const enabled = runToggle({ scene, args: ['set', 'on'] });
        expect(enabled.exitCode).toEqual(0);
        setLegacyEntries({
          repo: scene.repo,
          file: 'settings.of.repo.json',
          hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
        });
        return {
          ...runToggle({ scene, args: ['set', 'on'] }),
          after: getSettings({
            repo: scene.repo,
            file: 'settings.of.repo.json',
          }),
        };
      });

      then('it removes the legacy entry, and the state stays enabled', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = already enabled');
        expect(out.stdout).toContain(
          'also removed = an entry of the legacy toggle',
        );
        expect(getTermsHooks({ settings: out.after })).toEqual([]);
        expect(isStateFound(scene)).toEqual(true);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot(
          'set on - split layout, already enabled, legacy removed',
        );
      });
    });
  });

  given('[case19] a legacy copy over an enabled state, then a del', () => {
    // case14 drives `set off` over a legacy copy; this drives the other two paths of the
    //   write path: `set on` where the state is already enabled, and the `del` alias
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case19', layout: 'old' });
      const enabled = runToggle({ scene: fixture, args: ['set', 'on'] });
      expect(enabled.exitCode).toEqual(0);
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.json',
        hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
      });
      return fixture;
    });

    when('[t0] set on runs while the state is already enabled', () => {
      const out = useBeforeAll(async () => ({
        ...runToggle({ scene, args: ['set', 'on'] }),
        after: getSettings({ repo: scene.repo, file: 'settings.json' }),
      }));

      then('it removes the legacy entry, and the state stays enabled', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = already enabled');
        expect(out.stdout).toContain(
          'also removed = an entry of the legacy toggle',
        );
        expect(getTermsHooks({ settings: out.after })).toEqual([]);
        expect(isStateFound(scene)).toEqual(true);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot(
          'set on - already enabled, legacy removed',
        );
      });
    });

    when('[t1] del runs over a fresh legacy copy', () => {
      const out = useBeforeAll(async () => {
        setLegacyEntries({
          repo: scene.repo,
          file: 'settings.json',
          hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
        });
        const result = runToggle({ scene, args: ['del'] });
        return {
          ...result,
          after: getSettings({ repo: scene.repo, file: 'settings.json' }),
        };
      });

      then('it removes the legacy entry and the state', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('status = disabled (removed)');
        expect(out.stdout).toContain(
          'also removed = an entry of the legacy toggle',
        );
        expect(getTermsHooks({ settings: out.after })).toEqual([]);
        expect(isStateFound(scene)).toEqual(false);
      });

      then('the stdout matches the snapshot', () => {
        expect(out.stdout).toMatchSnapshot('del - removed, legacy removed');
      });
    });

    when(
      '[t2] del runs again, over a legacy copy and an already disabled state',
      () => {
        const out = useBeforeAll(async () => {
          setLegacyEntries({
            repo: scene.repo,
            file: 'settings.json',
            hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
          });
          const result = runToggle({ scene, args: ['del'] });
          return {
            ...result,
            after: getSettings({ repo: scene.repo, file: 'settings.json' }),
          };
        });

        then('it removes the legacy entry; the state stays absent', () => {
          expect(out.exitCode).toEqual(0);
          expect(out.stdout).toContain('status = already disabled');
          expect(out.stdout).toContain(
            'also removed = an entry of the legacy toggle',
          );
          expect(getTermsHooks({ settings: out.after })).toEqual([]);
          expect(isStateFound(scene)).toEqual(false);
        });

        then('the stdout matches the snapshot', () => {
          expect(out.stdout).toMatchSnapshot(
            'del - already disabled, legacy removed',
          );
        });
      },
    );
  });

  given('[case6] a settings target it cannot safely touch', () => {
    when('[t0] the target is a link', () => {
      const out = useBeforeAll(async () => {
        const fixture = genFixture({
          slug: 'terms-hook-case6-link',
          layout: 'none',
        });
        const elsewhere = path.join(fixture.home, 'elsewhere.json');
        fs.writeFileSync(elsewhere, '{}');
        fs.mkdirSync(path.join(fixture.repo, '.claude'), { recursive: true });
        fs.symlinkSync(
          elsewhere,
          path.join(fixture.repo, '.claude', 'settings.of.repo.json'),
        );
        return {
          setOn: runToggle({ scene: fixture, args: ['set', 'on'] }),
          setOff: runToggle({ scene: fixture, args: ['set', 'off'] }),
          get: runToggle({ scene: fixture, args: ['get'] }),
          elsewhere: fs.readFileSync(elsewhere, 'utf-8'),
          stateFound: isStateFound(fixture),
        };
      });

      then('each verb exits 2 with the qualified header and the fix', () => {
        for (const result of [out.setOn, out.setOff, out.get]) {
          expect(result.exitCode).toEqual(2);
          expect(result.stdout).toEqual('');
          expect(result.stderr).toContain(
            '✋ ConstraintError: the settings target is a link',
          );
          expect(result.stderr).toContain(
            'fix: replace the link with a real file',
          );
        }
      });

      then(
        'the file behind the link is untouched, and no state is written',
        () => {
          expect(out.elsewhere).toEqual('{}');
          expect(out.stateFound).toEqual(false);
        },
      );

      then('the stderr of each verb matches the snapshot', () => {
        expect(out.setOn.stderr).toMatchSnapshot('set on - refused, a link');
        expect(out.setOff.stderr).toMatchSnapshot('set off - refused, a link');
        expect(out.get.stderr).toMatchSnapshot('get - refused, a link');
      });
    });

    when('[t1] the target is not valid json', () => {
      const out = useBeforeAll(async () => {
        const fixture = genFixture({
          slug: 'terms-hook-case6-bad',
          layout: 'none',
        });
        const file = path.join(fixture.repo, '.claude', 'settings.json');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, '{ "hooks": {}, }');
        return {
          setOn: runToggle({ scene: fixture, args: ['set', 'on'] }),
          setOff: runToggle({ scene: fixture, args: ['set', 'off'] }),
          get: runToggle({ scene: fixture, args: ['get'] }),
          after: fs.readFileSync(file, 'utf-8'),
          stateFound: isStateFound(fixture),
        };
      });

      then('each verb exits 2 with the qualified header and the fix', () => {
        for (const result of [out.setOn, out.setOff, out.get]) {
          expect(result.exitCode).toEqual(2);
          expect(result.stdout).toEqual('');
          expect(result.stderr).toContain(
            '✋ ConstraintError: the settings target is not valid json',
          );
          expect(result.stderr).toContain('├─ parse = ');
          expect(result.stderr).toContain('fix: repair the json, then rerun');
        }
      });

      then('the file is byte-identical, and no state is written', () => {
        expect(out.after).toEqual('{ "hooks": {}, }');
        expect(out.stateFound).toEqual(false);
      });

      then('the stderr matches the snapshot', () => {
        expect(out.get.stderr).toMatchSnapshot('get - refused, not valid json');
      });
    });

    when(
      '[t2] the target parses but holds a hooks shape no verb can walk',
      () => {
        const body = '{ "hooks": { "Stop": "x" } }';
        const out = useBeforeAll(async () => {
          const fixture = genFixture({
            slug: 'terms-hook-case6-shape',
            layout: 'none',
          });
          const file = path.join(fixture.repo, '.claude', 'settings.json');
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, body);
          return {
            setOn: runToggle({ scene: fixture, args: ['set', 'on'] }),
            setOff: runToggle({ scene: fixture, args: ['set', 'off'] }),
            get: runToggle({ scene: fixture, args: ['get'] }),
            after: fs.readFileSync(file, 'utf-8'),
          };
        });

        then('each verb refuses with exit 2, never a crash', () => {
          for (const result of [out.setOn, out.setOff, out.get]) {
            expect(result.exitCode).toEqual(2);
            expect(result.stdout).toEqual('');
            expect(result.stderr).toContain(
              '✋ ConstraintError: the settings target holds a shape learn.terms.hook cannot walk',
            );
            expect(result.stderr).not.toContain('parse = ');
            expect(result.stderr).toContain(
              '├─ found = hooks.Stop is a string, not a list',
            );
          }
        });

        then('the file is byte-identical', () => {
          expect(out.after).toEqual(body);
        });

        then('the stderr matches the snapshot', () => {
          expect(out.setOn.stderr).toMatchSnapshot(
            'set on - refused, a hooks shape no verb can walk',
          );
        });
      },
    );

    when('[t3] the target is a dir', () => {
      const out = useBeforeAll(async () => {
        const fixture = genFixture({
          slug: 'terms-hook-case6-dir',
          layout: 'none',
        });
        fs.mkdirSync(path.join(fixture.repo, '.claude', 'settings.json'), {
          recursive: true,
        });
        return {
          setOn: runToggle({ scene: fixture, args: ['set', 'on'] }),
          setOff: runToggle({ scene: fixture, args: ['set', 'off'] }),
          get: runToggle({ scene: fixture, args: ['get'] }),
        };
      });

      then('each verb refuses with exit 2, never a crash', () => {
        for (const result of [out.setOn, out.setOff, out.get]) {
          expect(result.exitCode).toEqual(2);
          expect(result.stdout).toEqual('');
          expect(result.stderr).toContain(
            '✋ ConstraintError: the settings target is a dir',
          );
        }
      });

      then('the stderr matches the snapshot', () => {
        expect(out.get.stderr).toMatchSnapshot('get - refused, a dir');
      });
    });

    when('[t4] .claude links to a dir outside the repo', () => {
      const out = useBeforeAll(async () => {
        const fixture = genFixture({
          slug: 'terms-hook-case6-outside',
          layout: 'none',
        });
        const outside = path.join(fixture.home, 'claude-outside');
        fs.mkdirSync(outside, { recursive: true });
        fs.symlinkSync(outside, path.join(fixture.repo, '.claude'));
        return {
          setOn: runToggle({ scene: fixture, args: ['set', 'on'] }),
          setOff: runToggle({ scene: fixture, args: ['set', 'off'] }),
          get: runToggle({ scene: fixture, args: ['get'] }),
          outsideEntries: fs.readdirSync(outside),
        };
      });

      then('each verb refuses with exit 2', () => {
        for (const result of [out.setOn, out.setOff, out.get]) {
          expect(result.exitCode).toEqual(2);
          expect(result.stdout).toEqual('');
          expect(result.stderr).toContain(
            '✋ ConstraintError: the settings target resolves outside the repo',
          );
        }
      });

      then('naught is written outside the repo', () => {
        expect(out.outsideEntries).toEqual([]);
      });

      then('the stderr matches the snapshot', () => {
        expect(out.setOn.stderr).toMatchSnapshot(
          'set on - refused, a target outside the repo',
        );
      });
    });
  });

  given('[case7] a bad verb', () => {
    const scene = useBeforeAll(async () =>
      genFixture({ slug: 'terms-hook-case7', layout: 'none' }),
    );

    when('[t0] an unknown verb, no verb, two verbs, and --help run', () => {
      const out = useBeforeAll(async () => ({
        unknown: runToggle({ scene, args: ['enable'] }),
        absent: runToggle({ scene, args: [] }),
        setBare: runToggle({ scene, args: ['set'] }),
        setUnknown: runToggle({ scene, args: ['set', 'yes'] }),
        extra: runToggle({ scene, args: ['get', 'set', 'on'] }),
        flagged: runToggle({
          scene,
          args: ['set', 'on', '--mode', 'apply'],
        }),
        help: runToggle({ scene, args: ['--help'] }),
        helpShort: runToggle({ scene, args: ['-h'] }),
        helpOfVerb: runToggle({ scene, args: ['set', '--help'] }),
        claudeDirFound: fs.existsSync(path.join(scene.repo, '.claude')),
        meterDirFound: fs.existsSync(path.join(scene.repo, '.meter')),
      }));

      then('no refusal prints to stdout', () => {
        for (const result of [
          out.unknown,
          out.absent,
          out.setBare,
          out.setUnknown,
          out.extra,
          out.flagged,
        ])
          expect(result.stdout).toEqual('');
      });

      then('set with no value exits 2 and names on and off', () => {
        expect(out.setBare.exitCode).toEqual(2);
        expect(out.setBare.stderr).toContain(
          '✋ ConstraintError: `set` needs a value: on or off',
        );
      });

      then('set with an unknown value exits 2 and names on and off', () => {
        expect(out.setUnknown.exitCode).toEqual(2);
        expect(out.setUnknown.stderr).toContain(
          '✋ ConstraintError: unknown value `yes` for set; use on or off',
        );
      });

      then(
        '-h and a verb with --help each print the same help, and write naught',
        () => {
          for (const result of [out.helpShort, out.helpOfVerb]) {
            expect(result.exitCode).toEqual(0);
            expect(result.stdout).toEqual(out.help.stdout);
          }
          expect(out.claudeDirFound).toEqual(false);
        },
      );

      then('an unknown verb exits 2 and names the verbs', () => {
        expect(out.unknown.exitCode).toEqual(2);
        expect(out.unknown.stderr).toContain(
          '✋ ConstraintError: unknown verb `enable`',
        );
        for (const verb of ['get', 'set on', 'set off', 'del'])
          expect(out.unknown.stderr).toContain(verb);
      });

      then('no verb exits 2 and names that no verb was given', () => {
        expect(out.absent.exitCode).toEqual(2);
        expect(out.absent.stderr).toContain(
          '✋ ConstraintError: no verb given',
        );
      });

      then('two verbs exit 2 and name the extra args', () => {
        expect(out.extra.exitCode).toEqual(2);
        expect(out.extra.stderr).toContain(
          '✋ ConstraintError: unexpected arg(s): get set on',
        );
        expect(out.extra.stderr).toContain('help: rhx learn.terms.hook --help');
      });

      then(
        'a verb with a flag it does not take exits 2 and writes naught',
        () => {
          expect(out.flagged.exitCode).toEqual(2);
          expect(out.flagged.stderr).toContain(
            '✋ ConstraintError: unexpected arg(s): set on --mode apply',
          );
        },
      );

      then('no refusal writes a file', () => {
        expect(out.claudeDirFound).toEqual(false);
        expect(out.meterDirFound).toEqual(false);
      });

      then('--help exits 0 with usage, the verbs, and the default', () => {
        expect(out.help.exitCode).toEqual(0);
        expect(out.help.stdout).toContain(
          'usage = rhx learn.terms.hook <verb>',
        );
        expect(out.help.stdout).toContain('default = disabled');
      });

      then('the outputs match the snapshot', () => {
        expect(out.unknown.stderr).toMatchSnapshot('unknown verb');
        expect(out.absent.stderr).toMatchSnapshot('no verb given');
        expect(out.setBare.stderr).toMatchSnapshot('set with no value');
        expect(out.setUnknown.stderr).toMatchSnapshot(
          'set with an unknown value',
        );
        expect(out.extra.stderr).toMatchSnapshot('unexpected args');
        expect(out.flagged.stderr).toMatchSnapshot(
          'unexpected args, a verb with a flag',
        );
        expect(out.help.stdout).toMatchSnapshot('help');
      });
    });
  });

  given('[case9] the hook shell, before and after a clone opts in', () => {
    // the guard is the opt-in: drop it from the shell and t0 turns red, since the stub node
    //   would be reached. a stub node that names its own reach stands in for the face
    const scene = useBeforeAll(async () => {
      const repo = genTempDir({ slug: 'terms-hook-case9', git: true });
      const home = genTempDir({ slug: 'terms-hook-case9-home' });
      const stubDir = path.join(home, 'stub-bin');
      fs.mkdirSync(stubDir, { recursive: true });
      fs.writeFileSync(
        path.join(stubDir, 'node'),
        '#!/usr/bin/env bash\necho "node reached"\n',
        { mode: 0o755 },
      );
      return { repo, home, stubDir };
    });

    const runHookShell = () =>
      run({
        cmd: '/bin/bash',
        args: [
          HOOK_SHELL,
          '--skill',
          'learn.domain.terms',
          '--when',
          'hook.onStop',
        ],
        cwd: scene.repo,
        home: scene.home,
        pathPrefix: scene.stubDir,
      });

    when('[t0] the hook runs with no state file', () => {
      const out = useBeforeAll(async () => runHookShell());

      then('it exits 0, silent, before node starts', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toEqual('');
        expect(out.stderr).toEqual('');
      });

      then('the quiet stop matches the snapshot, an empty frame', () => {
        expect({ stdout: out.stdout, stderr: out.stderr }).toMatchSnapshot(
          'hook shell - no state, quiet',
        );
      });
    });

    when('[t1] the state file is present', () => {
      const out = useBeforeAll(async () => {
        fs.mkdirSync(path.join(scene.repo, '.meter'), { recursive: true });
        fs.writeFileSync(
          path.join(scene.repo, TERMS_HOOK_STATE_PATH_SHOWN),
          '{"status":"enabled"}\n',
        );
        return runHookShell();
      });

      then('the guard passes through to node, the term hook face', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toEqual('node reached\n');
        expect(out.stderr).toEqual('');
      });

      then('the pass-through matches the snapshot', () => {
        expect({ stdout: out.stdout, stderr: out.stderr }).toMatchSnapshot(
          'hook shell - the guard passes through',
        );
      });
    });

    when('[t2] the face runs by hand, with no state file', () => {
      // the guard reads only the hook face: the clone's distill guide runs whatever the state
      const out = useBeforeAll(async () => {
        fs.rmSync(path.join(scene.repo, TERMS_HOOK_STATE_PATH_SHOWN), {
          force: true,
        });
        return run({
          cmd: '/bin/bash',
          args: [HOOK_SHELL, '--skill', 'learn.domain.terms'],
          cwd: scene.repo,
          home: scene.home,
          pathPrefix: scene.stubDir,
        });
      });

      then('it reaches node, so the guide runs', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toEqual('node reached\n');
      });

      then('the by-hand face matches the snapshot', () => {
        expect({ stdout: out.stdout, stderr: out.stderr }).toMatchSnapshot(
          'hook shell - the face by hand, no state',
        );
      });
    });
  });

  given(
    '[case10] a legacy cleanup while rhachet holds its own lock on the settings file',
    () => {
      // the cleanup must take turns with rhachet's settings writers. hold rhachet's own
      // withRepoMutex on the file from outside, and assert the toggle waits for its release
      const scene = useBeforeAll(async () => {
        const fixture = genFixture({
          slug: 'terms-hook-case10',
          layout: 'split',
        });
        setLegacyEntries({
          repo: fixture.repo,
          file: 'settings.of.repo.json',
          hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
        });
        return fixture;
      });

      when(
        '[t0] set on starts while the key is held, then the hold ends',
        () => {
          const asLegacyCount = (): number =>
            getTermsHooks({
              settings: getSettings({
                repo: scene.repo,
                file: 'settings.of.repo.json',
              }),
            }).length;
          const out = useBeforeAll(async () => {
            const held = await runToggleUnderRhachetHold({
              scene,
              file: path.join(scene.repo, '.claude', 'settings.of.repo.json'),
              args: ['set', 'on'],
              whileHeld: () => ({
                legacy: asLegacyCount(),
                state: isStateFound(scene),
              }),
              holdMs: 4000,
            });
            return { ...held, legacyAfter: asLegacyCount() };
          });

          then('the toggle writes naught while rhachet holds the key', () => {
            expect(out.whileHeld).toEqual({ legacy: 1, state: false });
          });

          then('the toggle prints naught to stdout while it waits', () => {
            expect(out.stdoutWhileHeld).toEqual('');
          });

          then('stderr says, once, that it waits on another writer', () => {
            expect(out.stderr).toEqual(
              '⏳ another settings write holds .claude/settings.of.repo.json; learn.terms.hook waits for it, up to 2 min\n',
            );
          });

          then('the toggle writes once the hold ends', () => {
            expect(out.exitCode).toEqual(0);
            expect(out.legacyAfter).toEqual(0);
            expect(isStateFound(scene)).toEqual(true);
            expect(out.stdout).toContain('status = enabled (added)');
          });

          then('the frame after the release matches the snapshot', () => {
            expect({ stdout: out.stdout, stderr: out.stderr }).toMatchSnapshot(
              'set on - after the rhachet hold ends',
            );
          });
        },
      );
    },
  );

  given('[case12] a legacy cleanup over a file a human formatted', () => {
    // four-space indent and no trailer newline: a write in rhachet's own form would reformat
    // every line, so the cleanup must keep the form the file had
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case12', layout: 'old' });
      const file = path.join(fixture.repo, '.claude', 'settings.json');
      fs.writeFileSync(
        file,
        JSON.stringify(
          {
            permissions: { allow: ['Bash(echo:*)'] },
            env: { A: '1' },
            hooks: {
              Stop: [
                { matcher: '*', hooks: [{ ...TERMS_HOOK_DECLARED.hook }] },
              ],
            },
          },
          null,
          4,
        ),
      );
      return { ...fixture, file };
    });

    when('[t0] set on runs', () => {
      const out = useBeforeAll(async () => ({
        ...runToggle({ scene, args: ['set', 'on'] }),
        after: fs.readFileSync(scene.file, 'utf-8'),
      }));

      then('it exits 0 and removes the legacy entry', () => {
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('also removed = an entry');
        expect(out.after).not.toContain(TERMS_HOOK_DECLARED.fragment);
      });

      then('the file keeps the form it had', () => {
        expect(out.after).toContain('\n    "permissions": {');
        expect(out.after.endsWith('\n')).toEqual(false);
      });

      then('the file after matches the snapshot', () => {
        expect(out.after).toMatchSnapshot(
          'set on - legacy removed, a hand-formatted file',
        );
      });
    });
  });

  given('[case13] two set-on calls run at once over a legacy entry', () => {
    // both may pass the lock-free look before either writes, so the second must settle as a
    // no-op under the hold, and neither may fault
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({
        slug: 'terms-hook-case13',
        layout: 'split',
      });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.of.repo.json',
        hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
      });
      return fixture;
    });

    when('[t0] two set-on calls start together', () => {
      const out = useBeforeAll(async () => {
        const runs = await Promise.all([
          runToggleChild({ scene, args: ['set', 'on'] }),
          runToggleChild({ scene, args: ['set', 'on'] }),
        ]);
        return {
          runs,
          legacy: getTermsHooks({
            settings: getSettings({
              repo: scene.repo,
              file: 'settings.of.repo.json',
            }),
          }).length,
        };
      });

      then('both exit 0', () => {
        expect(out.runs.map((one) => one.exitCode)).toEqual([0, 0]);
      });

      then('exactly one removes the legacy entry', () => {
        expect(
          out.runs.filter((one) => one.stdout.includes('also removed')),
        ).toHaveLength(1);
      });

      then(
        'one adds the state and the other settles as already enabled',
        () => {
          const statuses = out.runs
            .map((one) =>
              one.stdout.includes('status = enabled (added)')
                ? 'added'
                : one.stdout.includes('status = already enabled')
                  ? 'already'
                  : 'other',
            )
            .sort();
          expect(statuses).toEqual(['added', 'already']);
        },
      );

      then('no legacy entry remains, and the state is on', () => {
        expect(out.legacy).toEqual(0);
        expect(isStateFound(scene)).toEqual(true);
      });

      then('the two frames match the snapshot, in a fixed order', () => {
        // which run wins the key varies per run, so the frames are sorted before the snap
        const frames = out.runs.map((one) => one.stdout).sort();
        expect(frames).toMatchSnapshot(
          'set on - two at once, one removes the legacy entry',
        );
      });
    });
  });

  given('[case16] a settings file the caller may not read', () => {
    // a denied read is a state the caller fixes with a chmod, so it is refused by name, exit 2,
    //   with that fix; a raw EACCES stack would name the fault and never the cure
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case16', layout: 'old' });
      fs.chmodSync(path.join(fixture.repo, '.claude', 'settings.json'), 0o000);
      return fixture;
    });

    when('[t0] get runs', () => {
      const out = useBeforeAll(async () => runToggle({ scene, args: ['get'] }));

      then('it refuses with exit 2 and names the chmod that fixes it', () => {
        expect(out.exitCode).toEqual(2);
        expect(out.stderr).toContain(
          '✋ ConstraintError: the settings target cannot be read, so learn.terms.hook will not read or rewrite it',
        );
        expect(out.stderr).toContain(
          'fix: grant read and write on it (chmod u+rw .claude/settings.json), then rerun the command',
        );
      });

      then('it prints naught on stdout', () => {
        expect(out.stdout).toEqual('');
      });

      then('the stderr matches the snapshot', () => {
        expect(out.stderr).toMatchSnapshot('get - refused, an unreadable file');
      });
    });
  });

  given('[case11] the layout splits while the cleanup waits on the key', () => {
    // the toggle picks the target to choose its key, then picks it again under the hold.
    // drop the re-pick and t0 turns red: the write lands on the old file rhachet no longer reads
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case11', layout: 'old' });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.json',
        hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
      });
      return fixture;
    });

    when(
      '[t0] set on waits on the old-layout key, and the split file appears',
      () => {
        const out = useBeforeAll(async () => {
          const fileOld = path.join(scene.repo, '.claude', 'settings.json');
          const fileSplit = path.join(
            scene.repo,
            '.claude',
            'settings.of.repo.json',
          );
          const before = fs.readFileSync(fileOld, 'utf-8');
          const held = await runToggleUnderRhachetHold({
            scene,
            file: fileOld,
            args: ['set', 'on'],
            whileHeld: () => fs.writeFileSync(fileSplit, '{}'),
            holdMs: 4000,
          });
          return {
            ...held,
            before,
            afterOld: fs.readFileSync(fileOld, 'utf-8'),
            afterSplit: fs.readFileSync(fileSplit, 'utf-8'),
          };
        });

        then('it refuses with exit 2 and names the layout change', () => {
          expect(out.exitCode).toEqual(2);
          expect(out.stderr).toContain(
            '✋ ConstraintError: the settings file moved to a new path while learn.terms.hook waited, so it changed no file',
          );
          expect(out.stderr).toContain(
            'fix: rerun the command; it will write the new path',
          );
        });

        then('neither file is written, nor the state', () => {
          expect(out.afterOld).toEqual(out.before);
          expect(out.afterSplit).toEqual('{}');
          expect(isStateFound(scene)).toEqual(false);
        });

        then('the stderr matches the snapshot', () => {
          expect(out.stderr).toMatchSnapshot(
            'set on - refused, the layout changed under the hold',
          );
        });
      },
    );
  });

  given('[case18] a .claude that is a plain file, not a dir', () => {
    // no refusal names this state, so the settings read faults in the fs and surfaces as a
    //   malfunction, exit 1, under the qualified header the wrapper renders
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({ slug: 'terms-hook-case18', layout: 'none' });
      fs.writeFileSync(path.join(fixture.repo, '.claude'), 'not a dir');
      return fixture;
    });

    when('[t0] set on runs', () => {
      const out = useBeforeAll(async () => ({
        ...runToggle({ scene, args: ['set', 'on'] }),
        after: fs.readFileSync(path.join(scene.repo, '.claude'), 'utf-8'),
      }));

      then('it exits 1 under the malfunction header, stdout empty', () => {
        expect(out.exitCode).toEqual(1);
        expect(out.stderr.startsWith('💥 MalfunctionError: ')).toEqual(true);
        expect(out.stdout).toEqual('');
      });

      then('the plain file is untouched, and no state is written', () => {
        expect(out.after).toEqual('not a dir');
        expect(isStateFound(scene)).toEqual(false);
      });

      then(
        'the header line matches the snapshot; the stack beneath carries host paths',
        () => {
          const header = (out.stderr.split('\n')[0] ?? '')
            .split(fs.realpathSync(scene.repo))
            .join('$REPO')
            .split(scene.repo)
            .join('$REPO');
          expect(header).toMatchSnapshot(
            'set on - malfunction, .claude is a plain file',
          );
        },
      );
    });
  });

  given('[case17] a cleanup that waits past its bound on rhachet’s key', () => {
    // the toggle's wait bound is two minutes, with no seam, so the clamp holds rhachet's key
    //   from outside for longer than that. rhachet's own lease (five minutes) outlives the wait,
    //   so the hold stands the whole time and the toggle's acquire times out for real
    // .note = this one hold runs past the file's 90s default, so the bound is raised here
    jest.setTimeout(240000);
    const scene = useBeforeAll(async () => {
      const fixture = genFixture({
        slug: 'terms-hook-case17',
        layout: 'split',
      });
      setLegacyEntries({
        repo: fixture.repo,
        file: 'settings.of.repo.json',
        hooks: [{ ...TERMS_HOOK_DECLARED.hook }],
      });
      return fixture;
    });

    when('[t0] set on runs while the key stays held past the wait', () => {
      const out = useBeforeAll(async () => {
        const file = path.join(scene.repo, '.claude', 'settings.of.repo.json');
        const before = fs.readFileSync(file, 'utf-8');
        const held = await runToggleUnderRhachetHold({
          scene,
          file,
          args: ['set', 'on'],
          whileHeld: () => undefined,
          holdMs: 130000,
        });
        return { ...held, before, after: fs.readFileSync(file, 'utf-8') };
      });

      then('it refuses with exit 2 and names the busy file', () => {
        expect(out.exitCode).toEqual(2);
        expect(out.stderr).toContain(
          '✋ ConstraintError: another process held the settings file past a 2 min wait, so learn.terms.hook changed no file',
        );
        expect(out.stderr).toContain(
          'settings = .claude/settings.of.repo.json',
        );
      });

      then(
        'it prints naught on stdout and writes naught, the state too',
        () => {
          expect(out.stdout).toEqual('');
          expect(out.after).toEqual(out.before);
          expect(isStateFound(scene)).toEqual(false);
        },
      );

      then('the stderr matches the snapshot', () => {
        expect(out.stderr).toMatchSnapshot(
          'set on - refused, the settings file stays held',
        );
      });
    });
  });
});
