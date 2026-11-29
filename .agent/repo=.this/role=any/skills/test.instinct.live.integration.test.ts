import * as fs from 'fs';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import {
  asSkillEnv,
  genStandInRhx,
  type SkillCase,
  whenEachSkillCase,
} from './.test/runRepoSkill';

/**
 * .what = the help, each refusal, and the run hand-off of test.instinct.live
 * .why = the run hands off to a stand-in rhx, so the exact argv and the live gate it sets are
 *        pinned with no brain asked
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = run all the live-brain instinct suites'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["test.instinct.live: unknown arg '--loud'", '└─ fix: rhx test.instinct.live --help'] },
  { slug: 'scope-bare', args: ['--scope'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['test.instinct.live: --scope needs a value'] },
  {
    slug: 'run-all',
    args: [],
    code: 0,
    stdin: null,
    stdoutHas: ['stand-in rhx git.repo.test --what integration --mode apply --scope path://(stepInstinct|stepInstinct\\.eval|instinctFlagRateReplay|anthropicHaikuViaAmbientOauth)', 'gate=1'],
    stderrHas: [],
  },
  {
    slug: 'run-scope',
    args: ['--scope', 'stepInstinct'],
    code: 0,
    stdin: null,
    stdoutHas: ['└─ runs: path://stepInstinct, live', 'stand-in rhx git.repo.test --what integration --mode apply --scope path://stepInstinct'],
    stderrHas: [],
  },
];

describe('test.instinct.live.integration', () => {
  given('[case1] a temp dir with a stand-in rhx', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'test-instinct-live' }));
      const { bin } = genStandInRhx({
        dir: tempDir,
        lines: ['echo "🐚 stand-in rhx $* (gate=${BHRAIN_TEST_LIVE_BRAIN_INSTINCT:-unset})"'],
      });
      return { tempDir, env: asSkillEnv({ binFirst: bin }) };
    });

    whenEachSkillCase({ skill: 'test.instinct.live', cases: CASES, scene, mask: null });
  });
});
