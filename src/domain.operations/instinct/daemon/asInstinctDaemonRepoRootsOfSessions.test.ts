import { asInstinctDaemonRepoRootsOfSessions } from './asInstinctDaemonRepoRootsOfSessions';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';

const session = (repoRoot: string, key: string): InstinctDaemonSession => ({
  schema: 1,
  sessionKey: key,
  transcriptPath: `/t/${key}.jsonl`,
  repoRoot,
  roles: [],
  brainEnv: null,
  cloneAddr: null,
  version: '1.0.0',
  generation: 1,
});

const TEST_CASES = [
  {
    description: 'no sessions yield no roots',
    given: { sessions: [] },
    expect: { output: [] },
  },
  {
    description: 'seats of one repo yield that root once',
    given: { sessions: [session('/a', 'k1'), session('/a', 'k2')] },
    expect: { output: ['/a'] },
  },
  {
    description: 'roots keep first-seen order, each once',
    given: {
      sessions: [
        session('/b', 'k1'),
        session('/a', 'k2'),
        session('/b', 'k3'),
        session('/c', 'k4'),
        session('/a', 'k5'),
      ],
    },
    expect: { output: ['/b', '/a', '/c'] },
  },
];

describe('asInstinctDaemonRepoRootsOfSessions', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonRepoRootsOfSessions(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
