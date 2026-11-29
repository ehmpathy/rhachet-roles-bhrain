import * as fs from 'fs';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import {
  asSkillEnv,
  genStandInRhx,
  type SkillCase,
  whenEachSkillCase,
} from './.test/runRepoSkill';

/**
 * .what = the help, each refusal, and the run hand-off of test.clone.say.live, with and without
 *         its --after wait
 * .why = the run hands off to a stand-in rhx, so the exact argv and the clone it names are pinned
 *        with no clone said into
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ["# .what = run the real `rhx clone say` into a live clone"], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["test.clone.say.live: unknown arg '--loud'", '└─ fix: rhx test.clone.say.live --help'] },
  { slug: 'addr-bare', args: ['--addr'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['test.clone.say.live: --addr needs a value'] },
  { slug: 'addr-absent', args: [], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--addr '' does not name a clone as @:<clone>"] },
  { slug: 'addr-no-prefix', args: ['--addr', 'foo'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--addr 'foo' does not name a clone as @:<clone>"] },
  { slug: 'after-bare', args: ['--addr', '@:clone', '--after'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['test.clone.say.live: --after needs a value'] },
  { slug: 'after-not-a-count', args: ['--addr', '@:clone', '--after', 'soon'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['test.clone.say.live: --after needs a value'] },
  {
    slug: 'run',
    args: ['--addr', '@:clone'],
    code: 0,
    stdin: null,
    stdoutHas: ['└─ runs: path://sayToClone, live', 'stand-in rhx git.repo.test --what integration --mode apply --scope path://sayToClone', 'addr=@:clone'],
    stderrHas: [],
  },
  {
    slug: 'run-after-a-wait',
    args: ['--addr', '@:clone', '--after', '1'],
    code: 0,
    stdin: null,
    stdoutHas: ["├─ wait: 1s, so the clone's own turn can end first", 'addr=@:clone'],
    stderrHas: [],
  },
];

describe('test.clone.say.live.integration', () => {
  given('[case1] a temp dir with a stand-in rhx', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'test-clone-say-live' }));
      const { bin } = genStandInRhx({
        dir: tempDir,
        lines: ['echo "🐚 stand-in rhx $* (addr=${BHRAIN_TEST_LIVE_CLONE_ADDR:-unset})"'],
      });
      return { tempDir, env: asSkillEnv({ binFirst: bin }) };
    });

    whenEachSkillCase({ skill: 'test.clone.say.live', cases: CASES, scene, mask: null });
  });
});
