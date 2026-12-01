import * as fs from 'fs';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import {
  asSkillEnv,
  genStandInRhx,
  type SkillCase,
  whenEachSkillCase,
} from './.test/runRepoSkill';

/**
 * .what = the help, each refusal, the plan, and the apply hand-off of eval.instinct.live
 * .why = the apply hands off to a stand-in rhx, so the exact argv and the live gate it sets are
 *        pinned with no brain asked
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = run one opt-in live instinct eval suite'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["eval.instinct.live: unknown arg '--loud'", '└─ fix: rhx eval.instinct.live --help'] },
  { slug: 'suite-absent', args: [], code: 2, stdin: null, stdoutHas: [], stderrHas: ['eval.instinct.live: --suite needs a value'] },
  { slug: 'suite-bare-last', args: ['--suite'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['eval.instinct.live: --suite needs a value'] },
  { slug: 'suite-bogus', args: ['--suite', 'bogus'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--suite 'bogus' is not a live instinct suite"] },
  { slug: 'mode-unknown', args: ['--suite', 'stepInstinct', '--mode', 'loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--mode 'loud' is not plan or apply"] },
  { slug: 'plan', args: ['--suite', 'stepInstinct'], code: 0, stdin: null, stdoutHas: ["would run: rhx git.repo.test --what integration --scope 'path://stepInstinct'"], stderrHas: [] },
  {
    slug: 'apply',
    args: ['--suite', 'stepInstinct', '--mode', 'apply'],
    code: 0,
    stdin: null,
    stdoutHas: ['└─ runs: path://stepInstinct, live', 'stand-in rhx git.repo.test --what integration --scope path://stepInstinct --mode apply --log always', 'gate=1'],
    stderrHas: [],
  },
];

describe('eval.instinct.live.integration', () => {
  given('[case1] a temp dir with a stand-in rhx', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'eval-instinct-live' }));
      const { bin } = genStandInRhx({
        dir: tempDir,
        lines: ['echo "🐚 stand-in rhx $* (gate=${BHRAIN_TEST_LIVE_BRAIN_INSTINCT:-unset})"'],
      });
      return { tempDir, env: asSkillEnv({ binFirst: bin }) };
    });

    whenEachSkillCase({ skill: 'eval.instinct.live', cases: CASES, scene, mask: null });
  });
});
