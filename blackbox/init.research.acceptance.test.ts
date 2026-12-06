import * as fs from 'fs/promises';
import * as path from 'path';

import { genTempDir, given, then, useThen, when } from 'test-fns';

import { asSnapshotSafe, invokeResearchSkill } from './.test/invokeResearchSkill';

/**
 * .what = mask the volatile bytes of a laid stone: the stamped session prefix, then the date
 * .why = the prefix carries a salt that varies by date. the mask keys on the research dir name the
 *        run actually laid, plus any salt and the `-` after it, so it masks any research name, and
 *        a new session suffix cannot slip the salt past it
 */
const asStoneTextStable = (input: {
  text: string;
  researchDirName: string;
}): string =>
  input.text
    .replace(
      new RegExp(
        `${input.researchDirName.replace(/\./g, '\\.')}(_s\\d+)?(?=-)`,
        'g',
      ),
      '<PREFIX>',
    )
    .replace(/v\d{4}_\d{2}_\d{2}/g, 'v<DATE>');

/**
 * .what = create a temp directory ready for init.research tests
 * .why = acceptance tests need isolated git repos with rhachet roles linked
 */
const genResearchTestDir = (input: { slug: string }): string => {
  const tempDir = genTempDir({
    slug: input.slug,
    git: true,
    symlink: [
      // symlink rhachet-roles-bhrain package structure
      { at: 'node_modules/rhachet-roles-bhrain/package.json', to: 'package.json' },
      { at: 'node_modules/rhachet-roles-bhrain/dist', to: 'dist' },
    ],
  });

  // create minimal package.json for rhachet to discover roles
  require('fs').writeFileSync(
    path.join(tempDir, 'package.json'),
    JSON.stringify(
      {
        name: 'test-research',
        dependencies: {
          'rhachet-roles-bhrain': 'link:./node_modules/rhachet-roles-bhrain',
        },
      },
      null,
      2,
    ),
  );

  // link researcher role (sync since genTempDir returns sync)
  require('child_process').execSync('npx rhachet roles link --role researcher', {
    cwd: tempDir,
    stdio: 'pipe',
  });

  // create a feature branch (not main/master)
  require('child_process').execSync('git checkout -b test/init-research', {
    cwd: tempDir,
    stdio: 'pipe',
  });

  return tempDir;
};

/**
 * .what = run a git command in a temp repo, with an identity so a commit never stalls on config
 */
const execGit = (input: { cwd: string; args: string }): void => {
  require('child_process').execSync(
    `git -c user.email=human@example.com -c user.name="Test Human" ${input.args}`,
    { cwd: input.cwd, stdio: 'pipe' },
  );
};

/**
 * .what = put two editor stubs on PATH: `fake-editor` opens clean, `broken-editor` fails
 * .why = a snapshot that reads `opened in true` pins no real wording; a named stub does
 */
const genEditorStubsOnPath = async (input: {
  dir: string;
}): Promise<{ PATH: string }> => {
  const binDir = path.join(input.dir, '.bin-editors');
  await fs.mkdir(binDir, { recursive: true });
  await fs.writeFile(path.join(binDir, 'fake-editor'), '#!/bin/sh\nexit 0\n', {
    mode: 0o755,
  });
  await fs.writeFile(path.join(binDir, 'broken-editor'), '#!/bin/sh\nexit 1\n', {
    mode: 0o755,
  });
  return { PATH: `${binDir}:${process.env.PATH ?? ''}` };
};

describe('init.research', () => {
  given('[case1] empty directory', () => {
    when('[t0] init.research --name consensus-algorithms', () => {
      // one init backs every assertion below; each then only reads what it laid
      const scene = useThen('init.research succeeds', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-1' });
        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms',
        });
        expect(result.code).toEqual(0);
        const [researchDirName] = await fs.readdir(path.join(tempDir, '.research'));
        return {
          tempDir,
          result,
          researchDirName: researchDirName!,
          researchDir: path.join(tempDir, '.research', researchDirName!),
        };
      });

      then('cli output matches expected format', () => {
        expect(asSnapshotSafe(scene.result.stdout)).toMatchSnapshot();
      });

      then('.research directory is created with templates', async () => {
        // check research dir created
        const researchDirs = await fs.readdir(path.join(scene.tempDir, '.research'));
        expect(researchDirs.length).toEqual(1);
        expect(researchDirs[0]).toMatch(/^v\d{4}_\d{2}_\d{2}\.consensus-algorithms$/);

        // check templates created
        const files = await fs.readdir(scene.researchDir);
        expect(files).toContain('0.wish.md');
        expect(files).toContain('1.1.probes.aim.internal.stone');
        expect(files).toContain('.bind');
      });

      then('the laid web stones teach the bhrowser path, as a clone reads them', async () => {
        // read the stones the built package laid, so dist is what is proven
        for (const stone of ['1.2.probes.aim.external.stone', '2.probes.emit.stone']) {
          const text = await fs.readFile(path.join(scene.researchDir, stone), 'utf-8');
          expect(text).toContain('rhx browser.start --mode headfull --as ghost');
          expect(text).toContain('rhx browser.describe');
          expect(text).toContain('.play/temporary/');

          // the session prefix is stamped, never left for the clone to derive
          expect(text).not.toContain('$SESSION_PREFIX');
          expect(text).toContain(`--session ${scene.researchDirName}`);

          // the whole stone, prefix and date masked (the salt varies by date), so drift in what a
          // clone reads shows in the diff
          const textStable = asStoneTextStable({
            text,
            researchDirName: scene.researchDirName,
          });
          expect({ stone, text: textStable }).toMatchSnapshot();
        }
      });

      then('every other laid stone is snapped, as a clone reads it', async () => {
        // the web stones are snapped above; the rest carry the row statuses, the gaps, and the kinds
        const stones = (await fs.readdir(scene.researchDir))
          .filter((name) => name.endsWith('.stone'))
          .filter((name) => !['1.2.probes.aim.external.stone', '2.probes.emit.stone'].includes(name))
          .sort();
        expect(stones).toContain('4.probes.remit.stone');
        expect(stones).toContain('5.1.briefs.curate.blueprint.stone');
        for (const stone of stones) {
          const text = await fs.readFile(path.join(scene.researchDir, stone), 'utf-8');

          // the session prefix is stamped in every stone, so a resnap cannot absorb a raw variable
          expect(text).not.toContain('$SESSION_PREFIX');

          // the remit round stamps its own sessions, off the same prefix, as the built dist lays it
          if (stone === '4.probes.remit.stone')
            expect(text).toMatch(
              new RegExp(`--session ${scene.researchDirName}(_s\\d+)?-v2-q`),
            );
          const textStable = asStoneTextStable({
            text,
            researchDirName: scene.researchDirName,
          });
          expect({ stone, text: textStable }).toMatchSnapshot();
        }
      });

      then('.bind flag is created', async () => {
        // check bind dir created
        const bindFiles = await fs.readdir(path.join(scene.researchDir, '.bind'));
        expect(bindFiles.length).toEqual(1);
        expect(bindFiles[0]).toMatch(/\.consensus-algorithms\.flag$/);
      });
    });
  });

  given('[case2] research already bound', () => {
    when('[t0] init.research with same name (idempotent)', () => {
      then('returns successfully without error', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-idem' });

        // first init
        const result1 = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms',
        });
        expect(result1.code).toEqual(0);

        // second init (idempotent)
        const result2 = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms',
        });
        expect(result2.code).toEqual(0);
        expect(asSnapshotSafe(result2.stdout)).toMatchSnapshot();
      });
    });
  });

  given('[case3] absent required args', () => {
    when('[t0] init.research without --name', () => {
      then('returns error', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-noname' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '',
        });

        expect(result.code).not.toEqual(0);
        expect(result.stderr).toContain('--name is required');
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t1] init.research --name Bad_Name', () => {
      then('refuses as a constraint that names a valid example', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-badname' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name Bad_Name',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toMatch(
          /^✋ ConstraintError: research name must be lowercase/,
        );
        expect(result.stderr).toContain('  rhx init.research --name consensus-algorithms');
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t2] init.research --name consensus-algorithms --open, with no editor', () => {
      then('refuses and names the fix, with a full command', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-open' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --open',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toContain(
          '✋ ConstraintError: --open requires an editor name',
        );
        expect(result.stderr).toContain(
          'init.research --name consensus-algorithms --open code',
        );
        expect(result.stderr).toMatchSnapshot();
      });
    });

    when('[t3] init.research --name --open code, the name value absent', () => {
      then('refuses, and lays no route named after the next flag', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-name-flag' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name --open code',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toContain('✋ ConstraintError: --name is required');
        expect(result.stderr).toMatchSnapshot();
        await expect(fs.access(path.join(tempDir, '.research'))).rejects.toThrow();
      });
    });

    when('[t4] init.research --name consensus-algorithms --dir, the dir value absent', () => {
      then('refuses and names the fix, never falls back to the cwd', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-dir-bare' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --dir',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toContain(
          '✋ ConstraintError: --dir requires a directory',
        );
        expect(result.stderr).toContain(
          'init.research --name consensus-algorithms --dir ./sub',
        );
        expect(result.stderr).toMatchSnapshot();
        await expect(fs.access(path.join(tempDir, '.research'))).rejects.toThrow();
      });
    });

    when('[t5] init.research --name=consensus-algorithms, the = form', () => {
      then('reads as --name consensus-algorithms, and lays the route', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-name-eq' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name=consensus-algorithms',
        });

        expect(result.code).toEqual(0);
        const researchDirs = await fs.readdir(path.join(tempDir, '.research'));
        expect(researchDirs).toHaveLength(1);
        expect(researchDirs[0]).toMatch(/\.consensus-algorithms$/);
      });
    });
  });

  given('[case4] help flag', () => {
    when('[t0] init.research --help', () => {
      then('shows usage information', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-help' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--help',
        });

        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('usage:');
        expect(result.stdout).toContain('--name');
        expect(result.stdout).toContain('--dir');
        expect(result.stdout).toContain('--open');
        expect(result.stdout).toMatchSnapshot();
      });
    });

    when('[t1] init.research -h', () => {
      then('shows the same usage as --help', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-help-short' });

        const resultLong = await invokeResearchSkill({ cwd: tempDir, args: '--help' });
        const resultShort = await invokeResearchSkill({ cwd: tempDir, args: '-h' });

        expect(resultShort.code).toEqual(0);
        expect(resultShort.stdout).toEqual(resultLong.stdout);
      });
    });
  });

  given('[case5] a clone enrolled as researcher, with no research route', () => {
    when('[t0] the researcher role boots', () => {
      then('the bhrowser path and the browser-read rules are booted', () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-boot' });

        // boot the role as an enrolled clone would — no init.research, no route
        const booted: string = require('child_process').execSync(
          'npx rhachet roles boot --repo bhrain --role researcher',
          { cwd: tempDir, stdio: 'pipe', encoding: 'utf-8' },
        );

        // each rule must boot as a say tag; a bare name also hits the readme and ref tags
        for (const rule of [
          'rule.always.reach-for-bhrowser',
          'rule.forbid.websearch-and-webfetch',
          'rule.require.headful-browser-for-web-search',
          'rule.always.escalate-bot-walls-headful-then-human',
          'rule.always.enumerate-before-an-absence-claim',
          'rule.forbid.render-artifacts-as-facts',
          'rule.always.settle-or-drop-the-headline',
        ])
          expect(booted).toMatch(
            new RegExp(`<brief\\.say path="[^"]*/${rule.replace(/\./g, '\\.')}\\.md`),
          );

        // the path itself is booted, not merely the rule names
        expect(booted).toContain('rhx browser.start --mode headfull --as ghost');
        expect(booted).toContain(
          'npx rhachet roles link --repo bhrowser --role playwright',
        );

        // the whole boot, so a reviewer sees what the clone reads and drift shows in the diff
        expect(asSnapshotSafe(booted)).toMatchSnapshot();
      });
    });
  });

  given('[case6] a repo on a protected branch', () => {
    when('[t0] init.research --name consensus-algorithms on main', () => {
      then('refuses as a constraint that names the fix, with no stack', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-main' });
        require('child_process').execSync('git checkout -B main', {
          cwd: tempDir,
          stdio: 'pipe',
        });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toMatch(
          /^✋ ConstraintError: cannot bind research on protected branch/,
        );
        expect(result.stderr).toContain(
          'git checkout -b research/consensus-algorithms',
        );
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(result.stderr).toMatchSnapshot();

        // the refusal fires before any write, so no stray dir is left behind
        await expect(fs.access(path.join(tempDir, '.research'))).rejects.toThrow();
      });
    });
  });

  given('[case7] a target dir apart from the cwd', () => {
    when('[t0] init.research --name consensus-algorithms --dir sub', () => {
      then('the wish path it prints resolves from the cwd', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-dir' });
        await fs.mkdir(path.join(tempDir, 'sub'), { recursive: true });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --dir sub',
        });
        expect(result.code).toEqual(0);

        // the path a human copies must open the wish, from where they ran the command
        const wishPathPrinted = result.stdout.match(
          /(\S*\.research\/v\d{4}_\d{2}_\d{2}\.consensus-algorithms\/0\.wish\.md)/,
        )?.[1];
        expect(wishPathPrinted).toMatch(/^sub\/\.research\//);
        await expect(
          fs.access(path.join(tempDir, wishPathPrinted!)),
        ).resolves.toBeUndefined();
        expect(asSnapshotSafe(result.stdout)).toMatchSnapshot();
      });
    });

    when('[t1] --dir sub, after a research was bound at the repo root', () => {
      then('the prior bind is still seen, so the branch refuses a second research', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-dir-rebind' });
        await fs.mkdir(path.join(tempDir, 'sub'), { recursive: true });
        const resultFirst = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name first-topic',
        });
        expect(resultFirst.code).toEqual(0);

        // the bind lookup runs from the git root, never from the --dir subdir
        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name second-topic --dir sub',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toMatch(
          /^✋ ConstraintError: this branch is already bound to \.research\/v\d{4}_\d{2}_\d{2}\.first-topic/,
        );
        // the flag path pastes from where the human ran the command
        const flagPathPrinted = result.stderr.match(/rhx rmsafe '([^']+)'/)?.[1];
        await expect(
          fs.access(path.join(tempDir, flagPathPrinted!)),
        ).resolves.toBeUndefined();
        expect(asSnapshotSafe(result.stderr)).toMatchSnapshot();
        await expect(fs.access(path.join(tempDir, 'sub', '.research'))).rejects.toThrow();
      });
    });

    when('[t2] --dir as an absolute path, then the same research through a symlink to it', () => {
      then('both runs land on one research, and the second is a no-op', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-dir-abs' });
        await fs.mkdir(path.join(tempDir, 'sub'), { recursive: true });
        await fs.symlink(path.join(tempDir, 'sub'), path.join(tempDir, 'link'));

        const resultFirst = await invokeResearchSkill({
          cwd: tempDir,
          args: `--name consensus-algorithms --dir ${path.join(tempDir, 'sub')}`,
        });
        expect(resultFirst.code).toEqual(0);

        // the symlink resolves to the bound research, never to a second one
        const resultSecond = await invokeResearchSkill({
          cwd: tempDir,
          args: `--name consensus-algorithms --dir ${path.join(tempDir, 'link')}`,
        });
        expect(resultSecond.code).toEqual(0);
        expect(resultSecond.stderr).not.toContain('already bound');
        const researchDirs = await fs.readdir(path.join(tempDir, 'sub', '.research'));
        expect(researchDirs).toHaveLength(1);
      });
    });

    when('[t3] --dir names a dir that does not exist', () => {
      then('refuses, names the fix, and prints no stack', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-dir-absent' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --dir absent',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toMatch(/^✋ ConstraintError: the target dir does not exist/);
        expect(result.stderr).toContain("mkdir -p 'absent'");
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(
          result.stderr.replace(/"dir": "[^"]+"/, '"dir": "<DIR>"'),
        ).toMatchSnapshot();
      });
    });
  });

  given('[case8] a branch already bound to another research', () => {
    when('[t0] init.research --name second-topic after --name first-topic', () => {
      then('refuses, names both ways out, and leaves no stray dir', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-rebind' });
        const resultFirst = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name first-topic',
        });
        expect(resultFirst.code).toEqual(0);

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name second-topic',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toMatch(
          /^✋ ConstraintError: this branch is already bound to \.research\/v\d{4}_\d{2}_\d{2}\.first-topic/,
        );
        expect(result.stderr).toContain('git checkout -b research/second-topic');
        expect(result.stderr).toContain('rhx rmsafe');
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(asSnapshotSafe(result.stderr)).toMatchSnapshot();

        // the second topic laid naught: the only research dir is the first one
        const researchDirs = await fs.readdir(path.join(tempDir, '.research'));
        expect(researchDirs).toHaveLength(1);
        expect(researchDirs[0]).toMatch(/\.first-topic$/);
      });
    });
  });

  given('[case9] a dir outside any git repo', () => {
    when('[t0] init.research --name consensus-algorithms --dir sub, git stops above sub', () => {
      then('refuses, names the fix, and leaves no stray dir', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-norepo' });
        await fs.mkdir(path.join(tempDir, 'sub'), { recursive: true });

        // git may not climb from sub into the temp repo, so sub reads as outside any repo
        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --dir sub',
          env: { GIT_CEILING_DIRECTORIES: tempDir },
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toMatch(
          /^✋ ConstraintError: research binds to a branch, and this dir is not a git repo/,
        );
        expect(result.stderr).toContain('run it inside a git repo');
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(
          result.stderr.replace(/"dir": "[^"]+"/, '"dir": "<DIR>"'),
        ).toMatchSnapshot();
        await expect(
          fs.access(path.join(tempDir, 'sub', '.research')),
        ).rejects.toThrow();
      });
    });

    when('[t1] a repo with no commits yet', () => {
      then('binds to the unborn branch, with no stack', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-unborn' });
        execGit({ cwd: tempDir, args: 'init -q -b research/fresh fresh' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --dir fresh',
        });

        expect(result.code).toEqual(0);
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(result.stdout).toContain('research/fresh');
        expect(asSnapshotSafe(result.stdout)).toMatchSnapshot();
        const bindFiles = await fs.readdir(
          path.join(
            tempDir,
            'fresh',
            '.research',
            (await fs.readdir(path.join(tempDir, 'fresh', '.research')))[0]!,
            '.bind',
          ),
        );
        expect(bindFiles).toEqual(['research.fresh.consensus-algorithms.flag']);
      });
    });

    when('[t2] a repo whose HEAD is detached', () => {
      then('refuses, names the fix, and leaves no stray dir', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-detached' });
        execGit({ cwd: tempDir, args: 'commit -q --allow-empty -m seed' });
        execGit({ cwd: tempDir, args: 'checkout -q --detach' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms',
        });

        expect(result.code).toEqual(2);
        expect(result.stderr).toMatch(
          /^✋ ConstraintError: research binds to a branch, and HEAD is detached/,
        );
        expect(result.stderr).toContain(
          'git checkout -b research/consensus-algorithms',
        );
        expect(result.stderr).not.toMatch(/\n\s+at /);
        expect(result.stderr).toMatchSnapshot();
        await expect(fs.access(path.join(tempDir, '.research'))).rejects.toThrow();
      });
    });
  });

  given('[case10] --open with an editor', () => {
    when('[t0] the editor opens the wish', () => {
      then('init succeeds and names the editor it used', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-open-ok' });

        // a stub on PATH stands in for an editor that opens and exits clean
        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --open fake-editor',
          env: await genEditorStubsOnPath({ dir: tempDir }),
        });

        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('opened in fake-editor');
        expect(result.stdout).not.toContain('tip: add --open');
        expect(result.stderr).not.toContain('could not open');
        expect(asSnapshotSafe(result.stdout)).toMatchSnapshot();
      });
    });

    when('[t1] the editor fails to open the wish', () => {
      then('init still succeeds, and a warn names the fix', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-open-fail' });

        // a stub on PATH stands in for an editor that fails
        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --open broken-editor',
          env: await genEditorStubsOnPath({ dir: tempDir }),
        });

        expect(result.code).toEqual(0);
        expect(result.stderr).toMatch(/^🟡 could not open the wish in broken-editor/);
        expect(result.stderr).toContain('fix: open');
        expect(asSnapshotSafe(result.stderr)).toMatchSnapshot();

        // the footer agrees with the warn: no tip to use the --open that was just used
        expect(result.stdout).not.toContain('tip: add --open');
        expect(result.stdout).toContain(
          'could not open in broken-editor; open it by hand',
        );
        expect(asSnapshotSafe(result.stdout)).toMatchSnapshot();

        // the route is laid regardless; the open is a convenience
        const researchDirs = await fs.readdir(path.join(tempDir, '.research'));
        expect(researchDirs).toHaveLength(1);
      });
    });

    when('[t2] the editor is not installed', () => {
      then('init still succeeds, and the warn and footer name the fix', async () => {
        const tempDir = genResearchTestDir({ slug: 'init-research-open-absent' });

        const result = await invokeResearchSkill({
          cwd: tempDir,
          args: '--name consensus-algorithms --open not-an-editor-anywhere',
        });

        // the shell's own not-found line varies by platform, so stderr is asserted, not snapped
        expect(result.code).toEqual(0);
        expect(result.stderr).toContain(
          '🟡 could not open the wish in not-an-editor-anywhere',
        );
        expect(result.stderr).toContain(
          'check that `not-an-editor-anywhere` is installed and opens a file',
        );
        expect(result.stdout).toContain(
          'could not open in not-an-editor-anywhere; open it by hand',
        );
        expect(asSnapshotSafe(result.stdout)).toMatchSnapshot();
      });
    });
  });
});
