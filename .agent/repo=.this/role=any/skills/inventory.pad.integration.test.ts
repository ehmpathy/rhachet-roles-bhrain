import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import {
  asSkillEnv,
  runRepoSkill,
  type SkillCase,
  whenEachSkillCase,
} from './.test/runRepoSkill';

/**
 * .what = a temp dir with one inventory: a summary and two entries whose ordinals are unpadded
 */
const genInventory = (input: { slug: string }): { tempDir: string } => {
  const tempDir = fs.realpathSync(genTempDir({ slug: input.slug }));
  const dir = path.join(tempDir, 'inv');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'inventory.of=fulcrums._.md'), '| case | title |\n|---|---|\n| F1 | x |\n| F10 | y |\n');
  fs.writeFileSync(path.join(dir, 'inventory.of=fulcrums.case=F1-x.md'), '# F1 · x\n\nthe body names F1 and stays as is\n');
  fs.writeFileSync(path.join(dir, 'inventory.of=fulcrums.case=F10-y.md'), '# F10 · y\n');
  fs.writeFileSync(path.join(tempDir, 'a-file.md'), 'not a dir\n');
  return { tempDir };
};

/**
 * .what = the help, each refusal, and the plan
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = pad the numeric ordinal of each `case=` entry'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud', 'x'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["inventory.pad: unknown arg '--loud'", '└─ fix: rhx inventory.pad --help'] },
  { slug: 'dir-bare', args: ['--dir'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['inventory.pad: --dir needs a value'] },
  { slug: 'dir-absent', args: ['--width', '3'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['inventory.pad: --dir needs a value'] },
  { slug: 'dir-not-a-dir', args: ['--dir', 'a-file.md'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['inventory.pad: --dir a-file.md is not a dir'] },
  { slug: 'width-not-a-count', args: ['--dir', 'inv', '--width', '0'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['--width 0 is not a whole number of 1 or more'] },
  { slug: 'mode-unknown', args: ['--dir', 'inv', '--mode', 'loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--mode 'loud' is not plan or apply"] },
  { slug: 'plan', args: ['--dir', 'inv'], code: 0, stdin: null, stdoutHas: ['inventory.of=fulcrums.case=F1-x.md → inventory.of=fulcrums.case=F001-x.md', '📚 inventory.pad --dir inv --width 3 --mode plan', '└─ next: rhx inventory.pad --dir inv --width 3 --mode apply'], stderrHas: [] },
];

describe('inventory.pad.integration', () => {
  given('[case1] an inventory with unpadded ordinals', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genInventory({ slug: 'inventory-pad' });
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'inventory.pad', cases: CASES, scene, mask: null });
  });

  given('[case2] the same inventory, padded by apply', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genInventory({ slug: 'inventory-pad-apply' });
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    when('[t0] apply runs, then runs again', () => {
      const runs = useBeforeAll(async () => {
        const run = () =>
          runRepoSkill({ skill: 'inventory.pad', args: ['--dir', 'inv', '--mode', 'apply'], cwd: scene.tempDir, stdin: null, env: scene.env });
        return { first: run(), second: run() };
      });

      then('the first renames each entry and pads each id in the summary rows and headers', () => {
        expect(runs.first.code).toEqual(0);
        expect(runs.first.stdout).toContain('✨ 2 entries padded; 1 summary rewritten');
        const dir = path.join(scene.tempDir, 'inv');
        expect(fs.readdirSync(dir).sort()).toEqual([
          'inventory.of=fulcrums._.md',
          'inventory.of=fulcrums.case=F001-x.md',
          'inventory.of=fulcrums.case=F010-y.md',
        ]);
        expect(fs.readFileSync(path.join(dir, 'inventory.of=fulcrums._.md'), 'utf-8')).toContain('| F001 | x |\n| F010 | y |');
      });

      then('an entry body is never rewritten', () => {
        expect(
          fs.readFileSync(path.join(scene.tempDir, 'inv/inventory.of=fulcrums.case=F001-x.md'), 'utf-8'),
        ).toEqual('# F001 · x\n\nthe body names F1 and stays as is\n');
      });

      then('the second finds naught to pad, so a rerun converges', () => {
        expect(runs.second.code).toEqual(0);
        expect(runs.second.stdout).toContain('every ordinal holds its width; none to pad');
      });
    });
  });
});
