import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import {
  asSkillEnv,
  DIR_OF_REPO,
  genStandInRhx,
  runRepoSkill,
  type SkillCase,
  whenEachSkillCase,
} from './.test/runRepoSkill';

/**
 * .what = the real sedreplace, which the batch hands each pair to
 */
const PATH_OF_SEDREPLACE = path.join(
  DIR_OF_REPO,
  '.agent/repo=ehmpathy/role=mechanic/skills/claude.tools/sedreplace.sh',
);

/**
 * .what = a temp git repo with one file to rewrite and one route seed git tracks
 */
const genRepoWithSeed = (input: { slug: string }): { tempDir: string } => {
  const tempDir = fs.realpathSync(genTempDir({ slug: input.slug, git: true }));
  fs.writeFileSync(path.join(tempDir, 'a.txt'), 'alpha one\nalpha two\n');
  fs.mkdirSync(path.join(tempDir, '.behavior/r/.seeds'), { recursive: true });
  fs.writeFileSync(path.join(tempDir, '.behavior/r/.seeds/s.md'), 'alpha, as said\n');
  execSync('git add -A && git commit -q -m fixture --no-verify', { cwd: tempDir });
  return { tempDir };
};

/**
 * .what = the help, each refusal, and the loop over a stand-in sedreplace
 * .why = the stand-in pins the batch's own loop apart from sedreplace's output; the pair that
 *        starts with gamma matches no file
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = run a list of literal find-and-replace pairs over one glob'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["sedreplace.batch: unknown arg '--loud'", '└─ fix: rhx sedreplace.batch --help'] },
  { slug: 'pairs-absent', args: ['--glob', 'a.txt'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['sedreplace.batch: --pairs needs a value, @stdin'] },
  { slug: 'glob-absent', args: ['--pairs', '@stdin'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['sedreplace.batch: --glob needs a value'] },
  { slug: 'glob-bare-last', args: ['--pairs', '@stdin', '--glob'], code: 2, stdin: 'alpha\tbeta\n', stdoutHas: [], stderrHas: ['sedreplace.batch: --glob needs a value'] },
  { slug: 'mode-unknown', args: ['--pairs', '@stdin', '--glob', 'a.txt', '--mode', 'loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--mode 'loud' is not plan or apply"] },
  { slug: 'seeds-by-name', args: ['--pairs', '@stdin', '--glob', '.behavior/**/.seeds/*.md'], code: 2, stdin: 'alpha\tbeta\n', stdoutHas: [], stderrHas: ["reaches a route's verbatim .seeds/ (by name)"] },
  { slug: 'seeds-by-match', args: ['--pairs', '@stdin', '--glob', '**/*.md'], code: 2, stdin: 'alpha\tbeta\n', stdoutHas: [], stderrHas: ["reaches a route's verbatim .seeds/ (.behavior/r/.seeds/s.md)"] },
  { slug: 'row-no-tab', args: ['--pairs', '@stdin', '--glob', 'a.txt'], code: 2, stdin: 'alpha beta\n', stdoutHas: [], stderrHas: ["row 'alpha beta' has no <tab>"] },
  { slug: 'old-empty', args: ['--pairs', '@stdin', '--glob', 'a.txt'], code: 2, stdin: '\tbeta\n', stdoutHas: [], stderrHas: ["row '<tab>beta' has an empty <old>"] },
  { slug: 'new-empty', args: ['--pairs', '@stdin', '--glob', 'a.txt'], code: 2, stdin: 'alpha\t\n', stdoutHas: [], stderrHas: ["row 'alpha<tab>' has an empty <new>"] },
  { slug: 'plan', args: ['--pairs', '@stdin', '--glob', 'a.txt'], code: 0, stdin: 'alpha\tbeta\ngamma\tdelta\n', stdoutHas: ['stand-in sedreplace plan: alpha>beta', 'gamma → delta (0 files)', '└─ 2 pairs, plan'], stderrHas: [] },
  { slug: 'apply', args: ['--pairs', '@stdin', '--glob', 'a.txt', '--mode', 'apply'], code: 0, stdin: 'alpha\tbeta\ngamma\tdelta\n', stdoutHas: ['stand-in sedreplace apply: alpha>beta', '└─ 2 pairs, apply'], stderrHas: [] },
  // last, so no earlier snapshot renumbers: a second tab would ride into <new> unseen
  { slug: 'row-extra-tab', args: ['--pairs', '@stdin', '--glob', 'a.txt'], code: 2, stdin: 'alpha\tbeta\tgamma\n', stdoutHas: [], stderrHas: ["row 'alpha<tab>beta<tab>gamma' holds more than one <tab>"] },
  { slug: 'row-trail-tab', args: ['--pairs', '@stdin', '--glob', 'a.txt'], code: 2, stdin: 'alpha\tbeta\t\n', stdoutHas: [], stderrHas: ["row 'alpha<tab>beta<tab>' holds more than one <tab>"] },
];

describe('sedreplace.batch.integration', () => {
  given('[case1] a temp repo with one file, one seed, and a stand-in sedreplace', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genRepoWithSeed({ slug: 'sedreplace-batch' });
      const { bin } = genStandInRhx({
        dir: tempDir,
        lines: [
          'pair="$(tr \'\\0\' \'>\')"',
          'if [[ "$pair" == gamma* ]]; then echo "no files contain pattern"; exit 0; fi',
          'mode=plan; [[ "$*" == *"--mode apply"* ]] && mode=apply',
          'echo "   │  └─ stand-in $1 $mode: $pair"',
        ],
      });
      return { tempDir, env: asSkillEnv({ binFirst: bin }) };
    });

    whenEachSkillCase({ skill: 'sedreplace.batch', cases: CASES, scene, mask: null });
  });

  given('[case2] a temp repo where rhx hands each pair to the real sedreplace', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genRepoWithSeed({ slug: 'sedreplace-batch-real' });
      const { bin } = genStandInRhx({
        dir: tempDir,
        lines: [`if [[ "$1" == sedreplace ]]; then shift; exec bash '${PATH_OF_SEDREPLACE}' "$@"; fi`, 'exit 1'],
      });
      return { tempDir, env: asSkillEnv({ binFirst: bin }) };
    });

    when('[t0] two pairs are applied', () => {
      const result = useBeforeAll(async () =>
        runRepoSkill({
          skill: 'sedreplace.batch',
          args: ['--pairs', '@stdin', '--glob', 'a.txt', '--mode', 'apply'],
          cwd: scene.tempDir,
          stdin: 'alpha one\tbeta one\nalpha two\tbeta two\n',
          env: scene.env,
        }),
      );

      then('it exits 0 and reports both pairs applied', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('└─ 2 pairs, apply');
      });

      then('the file holds the rewritten bytes', () => {
        expect(fs.readFileSync(path.join(scene.tempDir, 'a.txt'), 'utf-8')).toEqual(
          'beta one\nbeta two\n',
        );
      });

      then('the seed outside the glob is untouched', () => {
        expect(
          fs.readFileSync(path.join(scene.tempDir, '.behavior/r/.seeds/s.md'), 'utf-8'),
        ).toEqual('alpha, as said\n');
      });
    });
  });

  given('[case3] a temp repo where a good pair precedes a malformed row', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genRepoWithSeed({ slug: 'sedreplace-batch-half' });
      const { bin } = genStandInRhx({
        dir: tempDir,
        lines: [`if [[ "$1" == sedreplace ]]; then shift; exec bash '${PATH_OF_SEDREPLACE}' "$@"; fi`, 'exit 1'],
      });
      return { tempDir, env: asSkillEnv({ binFirst: bin }) };
    });

    when('[t0] the batch is applied', () => {
      const result = useBeforeAll(async () =>
        runRepoSkill({
          skill: 'sedreplace.batch',
          args: ['--pairs', '@stdin', '--glob', 'a.txt', '--mode', 'apply'],
          cwd: scene.tempDir,
          stdin: 'alpha one\tbeta one\nalpha two beta two\n',
          env: scene.env,
        }),
      );

      then('it exits 2 and names the bad row', () => {
        expect(result.code).toEqual(2);
        expect(result.stderr).toContain("row 'alpha two beta two' has no <tab>");
      });

      then('it prints naught to stdout, since no pair was sent', () => {
        expect(result.stdout).toEqual('');
      });

      then('the file holds its original bytes, so no half batch landed', () => {
        expect(fs.readFileSync(path.join(scene.tempDir, 'a.txt'), 'utf-8')).toEqual(
          'alpha one\nalpha two\n',
        );
      });
    });
  });
});
