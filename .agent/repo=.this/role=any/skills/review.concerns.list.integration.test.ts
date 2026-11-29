import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import { asSkillEnv, type SkillCase, whenEachSkillCase } from './.test/runRepoSkill';

/**
 * .what = one merged report per lane: a partitioned lane whose partitions each restart at
 *         blocker.1, and a lane with no partitions
 */
const REPORT_OF_PARTITIONS = [
  '🦉 needs your talons',
  '',
  '## partition: alpha',
  '# blocker.1: the first',
  '# nitpick.1: the second',
  '## partition: beta',
  '# blocker.1: the third',
  '',
].join('\n');
const REPORT_FLAT = ['# nitpick.1: the only one', ''].join('\n');

const ARGS_OF_ROUND = ['--route', 'route', '--stone', '5.3.verification', '--iter', 'i001'];

/**
 * .what = the help, each refusal, and the lane-wide map of a round's concerns
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = list every concern of one stone'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud', 'x'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["review.concerns.list: unknown arg '--loud'", '└─ fix: rhx review.concerns.list --help'] },
  { slug: 'route-bare', args: ['--route'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['review.concerns.list: --route needs a value'] },
  { slug: 'stone-absent', args: ['--route', 'route', '--iter', 'i001'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['review.concerns.list: --stone needs a value'] },
  { slug: 'iter-not-a-round', args: ['--route', 'route', '--stone', '5.3.verification', '--iter', 'one'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--iter 'one' is not a round, as iNNN"] },
  { slug: 'no-report', args: ['--route', 'route', '--stone', '5.3.verification', '--iter', 'i009'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['no i009 report of 5.3.verification under route/.reviews/peer'] },
  {
    slug: 'a-round',
    args: ARGS_OF_ROUND,
    code: 0,
    stdin: null,
    stdoutHas: [
      '├─ concerns: 4',
      'r001 lane-a | blocker.1 | alpha | the first',
      'r001 lane-a | blocker.2 | beta | the third',
      'r002 lane-b | nitpick.1 | - | the only one',
      '🔍 review.concerns.list --route route --stone 5.3.verification --iter i001',
    ],
    stderrHas: [],
  },
  // last, so no earlier snapshot renumbers: --iter absent, and bare as the last arg
  { slug: 'iter-absent', args: ['--route', 'route', '--stone', '5.3.verification'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['review.concerns.list: --iter needs a value'] },
  { slug: 'iter-bare-last', args: ['--route', 'route', '--stone', '5.3.verification', '--iter'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['review.concerns.list: --iter needs a value'] },
];

describe('review.concerns.list.integration', () => {
  given('[case1] a route whose round holds two lane reports', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'review-concerns-list' }));
      const dir = path.join(tempDir, 'route/.reviews/peer');
      fs.mkdirSync(dir, { recursive: true });
      const stem = '5.3.verification._.review.i001.abc';
      fs.writeFileSync(path.join(dir, `${stem}.r001._.given.by_peer.lane-a.report.md`), REPORT_OF_PARTITIONS);
      fs.writeFileSync(path.join(dir, `${stem}.r002._.given.by_peer.lane-b.report.md`), REPORT_FLAT);
      // a given that is no merged report is skipped
      fs.writeFileSync(path.join(dir, `${stem}.r002._.given.by_peer.lane-b.md`), 'tallied\n');
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'review.concerns.list', cases: CASES, scene, mask: null });
  });
});
