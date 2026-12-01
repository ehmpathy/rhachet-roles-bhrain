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
    description: 'the retired soft-child when halts, with the two it takes',
    given: {
      argv: ['--role', 'skeptic', '--when', 'hook.onStop.say'],
    },
    expect: {
      output: {
        fault: '--when takes hook.onBoot or hook.onStop, got "hook.onStop.say"',
      },
    },
  },
  {
    description: 'the retired --then flag halts as unrecognized',
    given: {
      argv: ['--role', 'skeptic', '--then', 'question-solutions'],
    },
    expect: { output: { fault: 'unrecognized flag(s): --then' } },
  },
  {
    description:
      'the hand run reads its --transcript path and its --to slug into the call',
    given: {
      argv: [
        '--role',
        'skeptic',
        '--transcript',
        '/tmp/turn.jsonl',
        '--to',
        'question-solutions',
      ],
    },
    expect: {
      output: {
        call: {
          role: 'skeptic',
          to: 'question-solutions',
          transcript: '/tmp/turn.jsonl',
          when: null,
          verb: { kind: 'run' },
        },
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
