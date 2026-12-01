import { asSkepticismRecordCallFromArgv } from './asSkepticismRecordCallFromArgv';

const TEST_CASES = [
  {
    description: 'no verb reads as get, and the dispatch flags pass through',
    given: {
      argv: [
        '--skill',
        'skepticism.record',
        '--repo',
        'bhrain',
        '--role',
        'skeptic',
      ],
    },
    expect: { call: { verb: 'get', slug: null } },
  },
  {
    description: 'set with a file source',
    given: {
      argv: [
        'set',
        '--slug',
        'stage-is-prep',
        '--claim',
        'the deploy targets prep',
        '--read',
        'serverless.yml:3',
        '--source-path',
        'serverless.yml',
      ],
    },
    expect: {
      call: {
        verb: 'set',
        slug: 'stage-is-prep',
        claim: 'the deploy targets prep',
        read: 'serverless.yml:3',
        source: { path: 'serverless.yml' },
      },
    },
  },
  {
    description: 'set with a command source',
    given: {
      argv: [
        'set',
        '--slug',
        'tests-pass',
        '--claim',
        'a',
        '--read',
        'b',
        '--source-command',
        'rhx git.repo.test',
        '--source-exit',
        '0',
      ],
    },
    expect: {
      call: {
        verb: 'set',
        slug: 'tests-pass',
        claim: 'a',
        read: 'b',
        source: { command: 'rhx git.repo.test', exit: 0 },
      },
    },
  },
  {
    description: 'set with two sources halts',
    given: {
      argv: [
        'set',
        '--slug',
        's',
        '--claim',
        'a',
        '--read',
        'b',
        '--source-path',
        'x',
        '--source-command',
        'c',
        '--source-exit',
        '0',
      ],
    },
    expect: {
      fault:
        'name one source: --source-path, or --source-command with --source-exit',
    },
  },
  {
    description: 'set with no read halts',
    given: {
      argv: ['set', '--slug', 's', '--claim', 'a', '--source-path', 'x'],
    },
    expect: {
      fault:
        'set needs --slug, --claim, --read, and a source: --source-path <file>, or --source-command <cmd> --source-exit <code>',
    },
  },
  {
    description: 'an exit that is not an integer halts',
    given: {
      argv: [
        'set',
        '--slug',
        's',
        '--claim',
        'a',
        '--read',
        'b',
        '--source-command',
        'c',
        '--source-exit',
        'ok',
      ],
    },
    expect: { fault: '--source-exit "ok" is not an integer' },
  },
  {
    description: 'a typo flag halts',
    given: { argv: ['get', '--slugg', 's'] },
    expect: { fault: 'unrecognized flag(s): --slugg' },
  },
  {
    description: 'an unknown verb halts',
    given: { argv: ['del', '--slug', 's'] },
    expect: { fault: 'unknown verb "del"; use set or get' },
  },
  {
    description:
      'a set-only flag on get halts, so a forgot verb never reads as a get',
    given: { argv: ['get', '--claim', 'a', '--read', 'b'] },
    expect: {
      fault:
        'get reads only --slug, but --claim, --read are flags of set; add the word set to write a record',
    },
  },
  {
    description: 'a set-only flag on the bare default halts the same way',
    given: { argv: ['--slug', 's', '--source-path', 'p'] },
    expect: {
      fault:
        'get reads only --slug, but --source-path is a flag of set; add the word set to write a record',
    },
  },
];

describe('asSkepticismRecordCallFromArgv', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asSkepticismRecordCallFromArgv(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
