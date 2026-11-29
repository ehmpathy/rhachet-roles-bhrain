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
 * .what = a stamp and a clock, built from parts at run time
 * .why = a literal here would be the very leak this skill and the repo's own sweep look for
 */
const DATE = ['2026', '01', '02'].join('-');
const STAMP = [DATE, 'T0', '3-04-05-678Z'].join('');
const CLOCK = ['13', '45'].join(':');

/**
 * .what = a temp git repo whose one untracked note holds a stamp and a clock, and whose one
 *         untracked code file holds a stamp
 */
const genRepoWithStamps = (input: { slug: string }): { tempDir: string } => {
  const tempDir = fs.realpathSync(genTempDir({ slug: input.slug, git: true }));
  fs.writeFileSync(path.join(tempDir, 'note.md'), `log ${STAMP} at ${CLOCK}\n`);
  fs.writeFileSync(path.join(tempDir, 'code.ts'), `const at = '${STAMP}';\n`);
  return { tempDir };
};

/**
 * .what = the help, each refusal, and the plan
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = strip every time-of-day from the text files'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud', 'x'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["timestamps.strip: unknown arg '--loud'", '└─ fix: rhx timestamps.strip --help'] },
  { slug: 'mode-bare', args: ['--mode'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['timestamps.strip: --mode needs a value'] },
  { slug: 'mode-unknown', args: ['--mode', 'loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--mode 'loud' is not plan or apply"] },
  {
    slug: 'plan',
    args: ['--base', 'HEAD'],
    code: 0,
    stdin: null,
    stdoutHas: ['├─ files to strip: 1', '│  └─ note.md', '└─ flagged for a hand look: 1', 'code.ts: holds a stamp; code, left for a hand fix'],
    stderrHas: [],
  },
];

describe('timestamps.strip.integration', () => {
  given('[case1] a branch whose note and code file each hold a stamp', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genRepoWithStamps({ slug: 'timestamps-strip' });
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'timestamps.strip', cases: CASES, scene, mask: null });

    when('[t5] the plan is read back', () => {
      then('the plan wrote no file', () => {
        expect(fs.readFileSync(path.join(scene.tempDir, 'note.md'), 'utf-8')).toContain(STAMP);
      });
    });
  });

  given('[case2] the same branch, stripped by apply', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genRepoWithStamps({ slug: 'timestamps-strip-apply' });
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    when('[t0] apply runs', () => {
      const result = useBeforeAll(async () =>
        runRepoSkill({ skill: 'timestamps.strip', args: ['--base', 'HEAD', '--mode', 'apply'], cwd: scene.tempDir, stdin: null, env: scene.env }),
      );

      then('it exits 0 and names the file it stripped', () => {
        expect(result.code).toEqual(0);
        expect(result.stdout).toContain('├─ files stripped: 1');
      });

      then('the note keeps its date and loses its time of day and its clock', () => {
        expect(fs.readFileSync(path.join(scene.tempDir, 'note.md'), 'utf-8')).toEqual(`log ${DATE} at \n`);
      });

      then('the code file is never written', () => {
        expect(fs.readFileSync(path.join(scene.tempDir, 'code.ts'), 'utf-8')).toContain(STAMP);
      });
    });
  });
});
