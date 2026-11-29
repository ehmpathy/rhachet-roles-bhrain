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
 * .what = a temp dir with two cases as a json array, their expected halves as a json map, and a
 *         map short one id
 */
const genCases = (input: { slug: string }): { tempDir: string } => {
  const tempDir = fs.realpathSync(genTempDir({ slug: input.slug }));
  fs.writeFileSync(
    path.join(tempDir, 'cases.json'),
    JSON.stringify([
      { id: 'a', reply: 'line one\nline two', note: 'kept in context' },
      { id: 'b', reply: 'only line' },
    ]),
  );
  fs.writeFileSync(path.join(tempDir, 'labels.json'), JSON.stringify({ a: { flag: true }, b: { flag: false } }));
  fs.writeFileSync(path.join(tempDir, 'labels.short.json'), JSON.stringify({ a: { flag: true } }));
  return { tempDir };
};

const ARGS_OF_SPLIT = ['--given', 'cases.json', '--id', 'id', '--field', 'reply', '--expected', 'labels.json', '--into', 'pairs'];

/**
 * .what = the help, each refusal, and the plan
 */
const CASES: SkillCase[] = [
  { slug: 'help', args: ['--help'], code: 0, stdin: null, stdoutHas: ['# .what = split eval cases held as data in code'], stderrHas: [] },
  { slug: 'arg-unknown', args: ['--loud', 'x'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["fixture.pairs.split: unknown arg '--loud'", '└─ fix: rhx fixture.pairs.split --help'] },
  { slug: 'given-absent', args: ['--id', 'id', '--field', 'reply', '--expected', 'labels.json', '--into', 'pairs'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['fixture.pairs.split: --given needs a value'] },
  { slug: 'into-bare-last', args: [...ARGS_OF_SPLIT.slice(0, -1)], code: 2, stdin: null, stdoutHas: [], stderrHas: ['fixture.pairs.split: --into needs a value'] },
  { slug: 'mode-unknown', args: [...ARGS_OF_SPLIT, '--mode', 'loud'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--mode 'loud' is not plan or apply"] },
  { slug: 'ext-unknown', args: [...ARGS_OF_SPLIT, '--ext', 'txt'], code: 2, stdin: null, stdoutHas: [], stderrHas: ["--ext 'txt' is not md, json, or jsonl"] },
  { slug: 'a-case-with-no-expected-half', args: ['--given', 'cases.json', '--id', 'id', '--field', 'reply', '--expected', 'labels.short.json', '--into', 'pairs'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['cases with no expected half: b'] },
  { slug: 'plan', args: ARGS_OF_SPLIT, code: 0, stdin: null, stdoutHas: ['🐚 fixture.pairs.split --given cases.json --id id --field reply --ext md --expected labels.json --into pairs --mode plan', '├─ case=a → .input.given.md + .input.context.json + .output.expected.json', '└─ case=b → .input.given.md + .output.expected.json'], stderrHas: [] },
  // last, so no earlier snapshot renumbers: each other required flag, absent
  { slug: 'id-absent', args: ['--given', 'cases.json', '--field', 'reply', '--expected', 'labels.json', '--into', 'pairs'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['fixture.pairs.split: --id needs a value'] },
  { slug: 'field-absent', args: ['--given', 'cases.json', '--id', 'id', '--expected', 'labels.json', '--into', 'pairs'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['fixture.pairs.split: --field needs a value'] },
  { slug: 'expected-absent', args: ['--given', 'cases.json', '--id', 'id', '--field', 'reply', '--into', 'pairs'], code: 2, stdin: null, stdoutHas: [], stderrHas: ['fixture.pairs.split: --expected needs a value'] },
];

describe('fixture.pairs.split.integration', () => {
  given('[case1] two cases and their expected halves', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genCases({ slug: 'fixture-pairs-split' });
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    whenEachSkillCase({ skill: 'fixture.pairs.split', cases: CASES, scene, mask: null });

    when(`[t${CASES.length}] the plan is read back`, () => {
      then('the plan wrote no file', () => {
        expect(fs.existsSync(path.join(scene.tempDir, 'pairs'))).toEqual(false);
      });
    });
  });

  given('[case2] the same cases, split by apply', () => {
    const scene = useBeforeAll(async () => {
      const { tempDir } = genCases({ slug: 'fixture-pairs-split-apply' });
      return { tempDir, env: asSkillEnv({ binFirst: null }) };
    });

    when('[t0] apply runs', () => {
      const result = useBeforeAll(async () =>
        runRepoSkill({ skill: 'fixture.pairs.split', args: [...ARGS_OF_SPLIT, '--mode', 'apply'], cwd: scene.tempDir, stdin: null, env: scene.env }),
      );

      then('it exits 0 and writes one pair per case, with a context file where one is owed', () => {
        expect(result.code).toEqual(0);
        expect(fs.readdirSync(path.join(scene.tempDir, 'pairs')).sort()).toEqual([
          'case=a.input.context.json',
          'case=a.input.given.md',
          'case=a.output.expected.json',
          'case=b.input.given.md',
          'case=b.output.expected.json',
        ]);
      });

      then('each half holds its bytes', () => {
        const dir = path.join(scene.tempDir, 'pairs');
        expect(fs.readFileSync(path.join(dir, 'case=a.input.given.md'), 'utf-8')).toEqual('line one\nline two\n');
        expect(JSON.parse(fs.readFileSync(path.join(dir, 'case=a.input.context.json'), 'utf-8'))).toEqual({ note: 'kept in context' });
        expect(JSON.parse(fs.readFileSync(path.join(dir, 'case=b.output.expected.json'), 'utf-8'))).toEqual({ flag: false });
      });
    });
  });
});
