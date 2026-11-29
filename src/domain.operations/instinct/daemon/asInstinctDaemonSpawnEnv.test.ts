import { asInstinctDaemonSpawnEnv } from './asInstinctDaemonSpawnEnv';

const MARKER = { key: 'INSTINCT_DAEMON_SPAWNED', value: '1' };

const TEST_CASES: {
  description: string;
  given: { env: NodeJS.ProcessEnv; home: string | null };
  expect: { env: NodeJS.ProcessEnv };
}[] = [
  {
    description: 'drops the presser clone identity, keeps the rest',
    given: {
      env: {
        PATH: '/bin',
        RHACHET_CLONE_SERIAL: 'abc',
        RHACHET_CLONE_SLUG: 'seat-a',
        ANTHROPIC_API_KEY: 'k',
      },
      home: null,
    },
    expect: {
      env: {
        PATH: '/bin',
        ANTHROPIC_API_KEY: 'k',
        INSTINCT_DAEMON_SPAWNED: '1',
      },
    },
  },
  {
    description: 'a named home replaces HOME',
    given: { env: { PATH: '/bin', HOME: '/old' }, home: '/tmp/home' },
    expect: {
      env: { PATH: '/bin', HOME: '/tmp/home', INSTINCT_DAEMON_SPAWNED: '1' },
    },
  },
];

describe('asInstinctDaemonSpawnEnv', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asInstinctDaemonSpawnEnv({ ...thisCase.given, marker: MARKER }),
      ).toEqual(thisCase.expect.env);
    }),
  );
});
