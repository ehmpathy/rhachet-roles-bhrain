import { asInstinctOptionsFromArgv } from './asInstinctOptionsFromArgv';

// the caller args, after getInvocationArgs strips the node and entry paths
const ARGV_HEAD: string[] = [];

const TEST_CASES: {
  description: string;
  given: { argv: string[] };
  expect: { output: ReturnType<typeof asInstinctOptionsFromArgv> };
}[] = [
  {
    description: 'the bare call with rules takes every default',
    given: { argv: [...ARGV_HEAD, '--rules', 'r/*.md'] },
    expect: {
      output: {
        options: {
          rules: ['r/*.md'],
          refs: [],
          optionalRules: false,
          transcript: null,
          filter: 'reply',
          brain: 'claude/code/haiku',
          output: null,
          mode: 'apply',
        },
      },
    },
  },
  {
    description: 'repeatable flags keep every value, in order; the rest parse',
    given: {
      argv: [
        ...ARGV_HEAD,
        '--rules',
        'a.md',
        '--rules',
        'b.md',
        '--refs',
        'c.md',
        '--optional',
        'rules',
        '--transcript',
        't.jsonl',
        '--filter',
        'exchange',
        '--output',
        'out/tree.md',
        '--mode',
        'plan',
        '--skill',
        'instinct',
        '--repo',
        'bhrain',
      ],
    },
    expect: {
      output: {
        options: {
          rules: ['a.md', 'b.md'],
          refs: ['c.md'],
          optionalRules: true,
          transcript: 't.jsonl',
          filter: 'exchange',
          brain: 'claude/code/haiku',
          output: 'out/tree.md',
          mode: 'plan',
        },
      },
    },
  },
  {
    description: 'a typo halts and names the flag',
    given: { argv: [...ARGV_HEAD, '--rules', 'r.md', '--filtr', 'reply'] },
    expect: { output: { fault: 'unrecognized flag(s): --filtr' } },
  },
  {
    description:
      'a stray word halts, so a mistyped mode never runs a live apply',
    given: {
      argv: [
        ...ARGV_HEAD,
        '--rules',
        'r.md',
        '--transcript',
        't.jsonl',
        'plan',
      ],
    },
    expect: {
      output: {
        fault:
          'unexpected word(s): plan; instinct takes flags only (e.g. --mode plan)',
      },
    },
  },
  {
    description: 'a valued flag with no value halts',
    given: { argv: [...ARGV_HEAD, '--rules', 'r.md', '--output'] },
    expect: { output: { fault: '--output needs a value' } },
  },
  {
    description: 'no rules halts',
    given: { argv: [...ARGV_HEAD, '--transcript', 't.jsonl'] },
    expect: { output: { fault: '--rules <glob> is required' } },
  },
  {
    description: 'a filter outside the closed set halts',
    given: { argv: [...ARGV_HEAD, '--rules', 'r.md', '--filter', 'all'] },
    expect: {
      output: { fault: '--filter takes reply or exchange, got "all"' },
    },
  },
];

describe('asInstinctOptionsFromArgv', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctOptionsFromArgv(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
