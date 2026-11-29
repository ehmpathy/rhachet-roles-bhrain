import * as fs from 'fs';
import { genTempDir, given, useBeforeAll } from 'test-fns';

import { asSkillEnv, type SkillCase, whenEachSkillCase } from './.test/runRepoSkill';

/**
 * .what = an epoch and a compact stamp, built from parts at run time, and the instant each
 *         decodes to (`toJSON` renders the same iso form the skill prints)
 * .why = a literal stamp here would be the very leak the repo's own sweep looks for, so each
 *        instant is computed, and the snapshot masks every decoded time of day
 */
const EPOCH_S = ['17000', '00000'].join('');
const UTC_OF_EPOCH = new Date(Number(EPOCH_S) * 1000).toJSON();
const COMPACT = ['20231114', 'T2', '21320Z'].join('');
const UTC_OF_COMPACT = new Date(Date.UTC(2023, 10, 14, 22, 13, 20)).toJSON();

/**
 * .what = mask each instant to its date, so no time of day is pinned in a tracked file
 */
const asStampsMasked = (text: string): string =>
  text
    .replace(/(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}\.\d{3}Z/g, '$1T<time>Z')
    .replace(/(\d{8})T\d{6}Z/g, '$1T<time>Z');

/**
 * .what = the help, each refusal, and a decode of each shape
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = decode each time-of-day a text holds'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["timestamps.decode: unknown arg '--loud'", '└─ fix: rhx timestamps.decode --help'] },
  { slug: 'value-absent', args: [], code: 2, stdin: null, stdoutHas: [], stderrHas: ['timestamps.decode: --value needs a value'] },
  { slug: 'value-bare', args: ['--value'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['timestamps.decode: --value needs a value'] },
  { slug: 'an-epoch', args: ['--value', `ca-${EPOCH_S}`], code: 0, stdin: null, stdoutHas: ['├─ kind: epoch s', `└─ utc: ${UTC_OF_EPOCH}`], stderrHas: [] },
  { slug: 'a-compact-stamp', args: ['--value', COMPACT], code: 0, stdin: null, stdoutHas: ['├─ kind: compact stamp', `└─ utc: ${UTC_OF_COMPACT}`], stderrHas: [] },
  { slug: 'no-stamp', args: ['--value', 'a plain id'], code: 0, stdin: null, stdoutHas: ['└─ no stamp found'], stderrHas: [] },
  { slug: 'two-values', args: ['--value', 'a plain id', '--value', `ca-${EPOCH_S}`], code: 0, stdin: null, stdoutHas: ['├─ value: a plain id', '│  └─ no stamp found', `└─ value: ca-${EPOCH_S}`], stderrHas: [] },
  { slug: 'from-stdin', args: ['--value', '@stdin'], code: 0, stdin: `piped ${EPOCH_S}\n`, stdoutHas: [`└─ utc: ${UTC_OF_EPOCH}`], stderrHas: [] },
];

describe('timestamps.decode.integration', () => {
  given('[case1] a temp dir', () => {
    const scene = useBeforeAll(async () => {
      const tempDir = fs.realpathSync(genTempDir({ slug: 'timestamps-decode' }));
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'timestamps.decode', cases: CASES, scene, mask: asStampsMasked });
  });
});
