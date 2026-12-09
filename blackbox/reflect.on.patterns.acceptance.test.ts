import * as path from 'path';
import { given, then, useBeforeAll, useThen, when } from 'test-fns';

import {
  execAsync,
  genTempDirForReflector,
  invokeReflectSkill,
  sanitizeReflectOutputForSnapshot,
} from './.test/invokeReflectSkill';

const ASSETS_DIR = path.join(__dirname, '.test/assets/reflect-snapshot');

describe('reflect.on.patterns', () => {
  const scene = useBeforeAll(async () => {
    // a repo with the reflector role linked
    const tempDir = genTempDirForReflector({
      slug: 'reflect-on-patterns',
      clone: ASSETS_DIR,
    });
    await execAsync('npx rhachet roles link --role reflector', {
      cwd: tempDir,
    });
    return { tempDir };
  });
  const asSnap = (output: string): string =>
    sanitizeReflectOutputForSnapshot(
      output.split(scene.tempDir).join('[TEMP_DIR]'),
    );

  given('[case1] the help flag', () => {
    when('[t0] the skill runs with --help', () => {
      const res = useThen('it succeeds', async () =>
        invokeReflectSkill({
          skill: 'reflect.on.patterns',
          subcommand: null,
          args: { help: true },
          cwd: scene.tempDir,
        }),
      );

      then('it prints the usage and exits 0', () => {
        expect(res.code).toEqual(0);
        expect(res.stdout).toContain('rhx reflect.on.patterns');
        expect(asSnap(res.stdout)).toMatchSnapshot();
      });
    });
  });

  given('[case2] a flag the command does not read', () => {
    when('[t0] the skill runs with an unknown flag', () => {
      const res = useThen('it halts', async () =>
        invokeReflectSkill({
          skill: 'reflect.on.patterns',
          subcommand: null,
          args: { pattern: 'x', bogus: 'y' },
          cwd: scene.tempDir,
        }),
      );

      then('it exits 2 with a constraint that names the flag', () => {
        expect(res.code).toEqual(2);
        expect(res.stderr).toContain('--bogus');
        expect(asSnap(res.stderr)).toMatchSnapshot();
      });
    });
  });

  given('[case3] a tree with no repo', () => {
    when('[t0] the skill runs with --tree and no --in', () => {
      const res = useThen('it halts', async () =>
        invokeReflectSkill({
          skill: 'reflect.on.patterns',
          subcommand: null,
          args: { pattern: 'x', tree: 'main' },
          cwd: scene.tempDir,
        }),
      );

      then('it exits 2 and names the flag to add', () => {
        expect(res.code).toEqual(2);
        expect(res.stderr).toContain('--tree needs --in');
        expect(asSnap(res.stderr)).toMatchSnapshot();
      });
    });
  });

  given('[case4] a patterns file that is absent', () => {
    when('[t0] the skill runs with --patterns on a path with no file', () => {
      const res = useThen('it halts', async () =>
        invokeReflectSkill({
          skill: 'reflect.on.patterns',
          subcommand: null,
          args: { patterns: 'no/such/template.yml' },
          cwd: scene.tempDir,
        }),
      );

      then('it exits 2 and names the path and the fix', () => {
        expect(res.code).toEqual(2);
        expect(res.stderr).toContain('--patterns file not found');
        expect(asSnap(res.stderr)).toMatchSnapshot();
      });
    });
  });

  given('[case5] a repo flag in the wrong shape', () => {
    when('[t0] the skill runs with --in that is no org/repo', () => {
      const res = useThen('it halts', async () =>
        invokeReflectSkill({
          skill: 'reflect.on.patterns',
          subcommand: null,
          args: { pattern: 'x', in: 'justone' },
          cwd: scene.tempDir,
        }),
      );

      then('it exits 2 and names the shape', () => {
        expect(res.code).toEqual(2);
        expect(res.stderr).toContain('--in takes <org>/<repo>');
        expect(asSnap(res.stderr)).toMatchSnapshot();
      });
    });
  });

  given('[case6] an error pattern with no speaker', () => {
    when('[t0] the skill runs with --when error and no --said-by', () => {
      const res = useThen('it halts', async () =>
        invokeReflectSkill({
          skill: 'reflect.on.patterns',
          subcommand: null,
          args: { pattern: 'x', when: 'error' },
          cwd: scene.tempDir,
        }),
      );

      then('it exits 2 and names the flag to add', () => {
        expect(res.code).toEqual(2);
        expect(res.stderr).toContain('--when error needs --said-by tool');
        expect(asSnap(res.stderr)).toMatchSnapshot();
      });
    });
  });

  given('[case7] a repo with a session that holds the pattern', () => {
    const sceneRead = useBeforeAll(async () => {
      // a transcript as claude writes it: a human turn, then an assistant turn that hands a step back
      const transcript = [
        {
          type: 'user',
          message: { role: 'user', content: 'ship the fix' },
        },
        {
          type: 'assistant',
          message: {
            content: [{ type: 'text', text: 'the commander must merge it.' }],
          },
        },
      ]
        .map((line) => JSON.stringify(line))
        .join('\n');
      const tempDir = genTempDirForReflector({
        slug: 'reflect-on-patterns-read',
        clone: ASSETS_DIR,
        mockClaudeProject: {
          mainFile: '11111111-1111-4111-8111-111111111111.jsonl',
          mainContent: `${transcript}\n`,
        },
      });
      await execAsync('npx rhachet roles link --role reflector', {
        cwd: tempDir,
      });
      return { tempDir };
    });

    when('[t0] the skill reads the session for a pattern it holds', () => {
      const res = useThen('it reads the corpus', async () =>
        invokeReflectSkill({
          skill: 'reflect.on.patterns',
          subcommand: null,
          args: { pattern: 'must merge' },
          cwd: sceneRead.tempDir,
        }),
      );

      then('it exits 0 and prints a report with no refusal', () => {
        expect(res.code).toEqual(0);
        expect(res.stdout.length).toBeGreaterThan(0);
        expect(res.stdout).not.toContain('ConstraintError');
        expect(res.stderr).not.toContain('ConstraintError');
        expect(
          sanitizeReflectOutputForSnapshot(
            res.stdout
              .split(sceneRead.tempDir)
              .join('[TEMP_DIR]')
              .replace(/\bin \d+(\.\d+)?s\b/g, 'in [N]s')
              .replace(/-tmp-\S*?\/11111111/g, '[PROJECT]/11111111'),
          ),
        ).toMatchSnapshot();
      });
    });
  });
});
