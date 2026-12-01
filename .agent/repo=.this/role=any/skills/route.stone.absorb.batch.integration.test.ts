import * as fs from 'fs';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import {
  asSkillEnv,
  genStandInRhx,
  type SkillCase,
  whenEachSkillCase,
} from './.test/runRepoSkill';

const FULCRUM = '.behavior/r/.fulcrums/inventory.of=fulcrums.case=F001-x.md';

/**
 * .what = the help, each refusal, a batch that lands, and a batch that a refused row halts
 * .why = the stand-in route.stone.set prints a two-line tree, so the snapshot proves each row's
 *        full output is kept; it refuses `--about blocker.9`, so the halt is proven with no route
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = absorb many review concerns of one stone', '--rows @stdin'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["route.stone.absorb.batch: unknown arg '--loud'", '└─ fix: rhx route.stone.absorb.batch --help'] },
  { slug: 'stone-absent', args: ['--rows', '@stdin'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['route.stone.absorb.batch: --stone needs a value'] },
  { slug: 'stone-bare-last', args: ['--rows', '@stdin', '--stone'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['route.stone.absorb.batch: --stone needs a value'] },
  { slug: 'rows-absent', args: ['--stone', '5.3.verification'], code: 2, stdin: 'lane\tconceded\tblocker.1\tbetter\n', stdoutHas: [], stderrHas: ['route.stone.absorb.batch: --rows needs a value, @stdin'] },
  { slug: 'row-empty-about', args: ['--stone', '5.3.verification', '--rows', '@stdin'], code: 2, stdin: 'lane\tconceded\t\tbetter\n', stdoutHas: [], stderrHas: ["row 'lane<tab>conceded<tab><tab>better' has an empty <about>"] },
  { slug: 'row-about-bare-ordinal', args: ['--stone', '5.3.verification', '--rows', '@stdin'], code: 2, stdin: 'lane\tconceded\t1\tbetter\n', stdoutHas: [], stderrHas: ["has <about> '1'; use blocker.N or nitpick.N"] },
  { slug: 'row-empty-reviewer', args: ['--stone', '5.3.verification', '--rows', '@stdin'], code: 2, stdin: '\tconceded\tblocker.1\tbetter\n', stdoutHas: [], stderrHas: ['has an empty <reviewer>'] },
  { slug: 'row-as-unknown', args: ['--stone', '5.3.verification', '--rows', '@stdin'], code: 2, stdin: 'lane\tagreed\tblocker.1\tbetter\n', stdoutHas: [], stderrHas: ["has <as> 'agreed'; use conceded or disputed"] },
  { slug: 'row-severity-unknown', args: ['--stone', '5.3.verification', '--rows', '@stdin'], code: 2, stdin: 'lane\tconceded\tblocker.1\tsevere\n', stdoutHas: [], stderrHas: ["concedes with severity 'severe'; use better or urgent"] },
  { slug: 'row-empty-last', args: ['--stone', '5.3.verification', '--rows', '@stdin'], code: 2, stdin: 'lane\tdisputed\tnitpick.1\n', stdoutHas: [], stderrHas: ['has an empty <last>'] },
  { slug: 'row-extra-field', args: ['--stone', '5.3.verification', '--rows', '@stdin'], code: 2, stdin: 'lane\tconceded\tblocker.1\tbetter\textra\n', stdoutHas: [], stderrHas: ['holds more than four fields'] },
  {
    slug: 'a-bad-row-sends-naught',
    args: ['--stone', '5.3.verification', '--rows', '@stdin'],
    code: 2,
    stdin: `lane\tconceded\tblocker.1\tbetter\nlane\tconceded\t\tbetter\n`,
    stdoutHas: [],
    stderrHas: ['has an empty <about>'],
  },
  {
    slug: 'batch-lands',
    args: ['--stone', '5.3.verification', '--rows', '@stdin'],
    code: 0,
    stdin: `lane\tconceded\tblocker.1\tbetter\n\nlane\tdisputed\tnitpick.1\t${FULCRUM}\n`,
    stdoutHas: [
      '├─ lane blocker.1 → conceded',
      '│  🗿 stand-in route.stone.set --stone 5.3.verification --as conceded --with lane --about blocker.1 --severity better',
      '│     └─ absorbed',
      `--as disputed --with lane --about nitpick.1 --why ${FULCRUM}`,
      '└─ 2 concerns absorbed',
    ],
    stderrHas: [],
  },
  {
    // rows.a.tsv ends with no newline: each file is read on its own, so its last row never merges into rows.b.tsv
    slug: 'two-row-files-one-with-no-final-newline',
    args: ['--stone', '5.3.verification', '--rows', 'rows.a.tsv', '--rows', 'rows.b.tsv'],
    code: 0,
    stdin: null,
    stdoutHas: [
      '🗿 route.stone.absorb.batch --stone 5.3.verification --rows rows.a.tsv --rows rows.b.tsv',
      '├─ lane blocker.1 → conceded',
      '├─ other blocker.2 → conceded',
      '└─ 2 concerns absorbed',
    ],
    stderrHas: [],
  },
  { slug: 'row-file-absent', args: ['--stone', '5.3.verification', '--rows', 'rows.none.tsv'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--rows file 'rows.none.tsv' not found"] },
  {
    slug: 'a-refused-row-halts-the-batch',
    args: ['--stone', '5.3.verification', '--rows', '@stdin'],
    code: 2,
    stdin: 'lane\tconceded\tblocker.9\tbetter\nlane\tconceded\tblocker.2\tbetter\n',
    stdoutHas: ['├─ lane blocker.9 → conceded'],
    stderrHas: ['stand-in refused blocker.9'],
  },
];

describe('route.stone.absorb.batch.integration', () => {
  given('[case1] a temp dir with a stand-in route.stone.set', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'route-stone-absorb-batch' }));
      const { bin } = genStandInRhx({
        dir: tempDir,
        lines: [
          'if [[ "$*" == *"--about blocker.9"* ]]; then echo "✋ stand-in refused blocker.9" >&2; exit 2; fi',
          'echo "🗿 stand-in $*"',
          'echo "   └─ absorbed"',
        ],
      });
      fs.writeFileSync(`${tempDir}/rows.a.tsv`, 'lane\tconceded\tblocker.1\tbetter');
      fs.writeFileSync(`${tempDir}/rows.b.tsv`, 'other\tconceded\tblocker.2\tbetter\n');
      return { tempDir, env: asSkillEnv({ binFirst: bin }) };
    });

    whenEachSkillCase({ skill: 'route.stone.absorb.batch', cases: CASES, scene, mask: null });
  });
});
