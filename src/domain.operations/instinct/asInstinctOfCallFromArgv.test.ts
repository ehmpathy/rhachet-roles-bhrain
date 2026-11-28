import { asInstinctOfCallFromArgv } from './asInstinctOfCallFromArgv';

const TEST_CASES: {
  description: string;
  given: { argv: string[] };
  expect: { output: ReturnType<typeof asInstinctOfCallFromArgv> };
}[] = [
  {
    description: 'a bare role is a run',
    given: { argv: ['--role', 'skeptic'] },
    expect: {
      output: {
        call: {
          role: 'skeptic',
          to: null,
          then: [],
          transcript: null,
          when: null,
          verb: { kind: 'run' },
        },
      },
    },
  },
  {
    description: 'the hook run, under the dispatcher flags',
    given: {
      argv: [
        '--skill',
        'instinct.of',
        '--repo',
        'bhrain',
        '--role',
        'skeptic',
        '--when',
        'hook.onStop',
      ],
    },
    expect: {
      output: {
        call: {
          role: 'skeptic',
          to: null,
          then: [],
          transcript: null,
          when: 'hook.onStop',
          verb: { kind: 'run' },
        },
      },
    },
  },
  {
    description: 'set --as enabled, narrowed by --to',
    given: {
      argv: [
        '--role',
        'skeptic',
        '--to',
        'question-solutions',
        'set',
        '--as',
        'enabled',
      ],
    },
    expect: {
      output: {
        call: {
          role: 'skeptic',
          to: 'question-solutions',
          then: [],
          transcript: null,
          when: null,
          verb: { kind: 'set', as: 'enabled' },
        },
      },
    },
  },
  {
    description: 'get and del take no --as',
    given: { argv: ['--role', 'skeptic', 'get', '--as', 'enabled'] },
    expect: { output: { fault: '--as goes with set only' } },
  },
  {
    description: 'set with no --as halts',
    given: { argv: ['--role', 'skeptic', 'set'] },
    expect: { output: { fault: 'set needs --as enabled or --as disabled' } },
  },
  {
    description: 'set with a bad --as halts and echoes the value',
    given: { argv: ['--role', 'skeptic', 'set', '--as', 'loud'] },
    expect: {
      output: {
        fault: 'set needs --as enabled or --as disabled, not --as loud',
      },
    },
  },
  {
    description: 'a typo flag halts',
    given: { argv: ['--role', 'skeptic', '--too', 'x'] },
    expect: { output: { fault: 'unrecognized flag(s): --too' } },
  },
  {
    description: 'no role halts',
    given: { argv: ['get'] },
    expect: { output: { fault: '--role <role> is required' } },
  },
  {
    description: 'a role with a shell mark halts',
    given: { argv: ['--role', 'skeptic; rm -rf x'] },
    expect: {
      output: {
        fault: '--role takes a kebab-case role name, got "skeptic; rm -rf x"',
      },
    },
  },
  {
    description: 'an unknown verb halts',
    given: { argv: ['--role', 'skeptic', 'enable'] },
    expect: {
      output: { fault: 'unknown verb "enable"; use get, set, or del' },
    },
  },
  {
    description: 'a --when beside a toggle verb halts',
    given: { argv: ['--role', 'skeptic', 'del', '--when', 'hook.onStop'] },
    expect: { output: { fault: '--when goes with a run, never with del' } },
  },
  {
    description: 'the soft child, narrowed to one instinct over one turn',
    given: {
      argv: [
        '--role',
        'skeptic',
        '--to',
        'question-assumptions',
        '--when',
        'hook.onStop.say',
        '--transcript',
        '/t.jsonl',
      ],
    },
    expect: {
      output: {
        call: {
          role: 'skeptic',
          to: 'question-assumptions',
          then: [],
          transcript: '/t.jsonl',
          when: 'hook.onStop.say',
          verb: { kind: 'run' },
        },
      },
    },
  },
  {
    description:
      'the soft child of a stop: the first instinct primes, the rest pour after it',
    given: {
      argv: [
        '--role',
        'skeptic',
        '--to',
        'question-assumptions',
        '--then',
        'question-solutions,question-fundamentals',
        '--when',
        'hook.onStop.say',
        '--transcript',
        '/t.jsonl',
      ],
    },
    expect: {
      output: {
        call: {
          role: 'skeptic',
          to: 'question-assumptions',
          then: ['question-solutions', 'question-fundamentals'],
          transcript: '/t.jsonl',
          when: 'hook.onStop.say',
          verb: { kind: 'run' },
        },
      },
    },
  },
  {
    description: 'a --then outside the soft child halts',
    given: {
      argv: ['--role', 'skeptic', '--then', 'question-solutions'],
    },
    expect: {
      output: { fault: '--then goes with --when hook.onStop.say only' },
    },
  },
  {
    description: 'a soft child with no --to halts, never asks only the first',
    given: {
      argv: [
        '--role',
        'skeptic',
        '--when',
        'hook.onStop.say',
        '--transcript',
        '/t.jsonl',
      ],
    },
    expect: {
      output: {
        fault:
          '--when hook.onStop.say is the soft child of one instinct: it needs --to <slug> and --transcript <path>',
      },
    },
  },
  {
    description: 'a soft child with no --transcript halts',
    given: {
      argv: [
        '--role',
        'skeptic',
        '--to',
        'question-assumptions',
        '--when',
        'hook.onStop.say',
      ],
    },
    expect: {
      output: {
        fault:
          '--when hook.onStop.say is the soft child of one instinct: it needs --to <slug> and --transcript <path>',
      },
    },
  },
];

describe('asInstinctOfCallFromArgv', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctOfCallFromArgv(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
