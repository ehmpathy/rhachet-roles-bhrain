import { given, then, when } from 'test-fns';

import type { InstinctsState } from '../asInstinctsStateFromText';
import type { InstinctDaemonSession } from './InstinctDaemonRecord';
import { isInstinctDaemonSessionOwed } from './isInstinctDaemonSessionOwed';

const session: InstinctDaemonSession = {
  schema: 1,
  sessionKey: 'sess-abc',
  transcriptPath: '/tmp/sess.jsonl',
  repoRoot: '/tmp/repo',
  roles: ['skeptic'],
  brainEnv: null,
  cloneAddr: null,
  version: '0.45.0',
  generation: 1,
};

const TEST_CASES: Array<{
  description: string;
  given: {
    session: InstinctDaemonSession;
    version: string;
    state: InstinctsState;
  };
  expect: { output: boolean };
}> = [
  {
    description:
      'a session of this version whose role has an instinct enabled is owed',
    given: {
      session,
      version: '0.45.0',
      state: { skeptic: { 'claims-unread': 'enabled' as const } },
    },
    expect: { output: true },
  },
  {
    description: 'a session of another version is not owed',
    given: {
      session,
      version: '0.46.0',
      state: { skeptic: { 'claims-unread': 'enabled' as const } },
    },
    expect: { output: false },
  },
  {
    description: 'a session whose role has every instinct disabled is not owed',
    given: {
      session,
      version: '0.45.0',
      state: { skeptic: { 'claims-unread': 'disabled' as const } },
    },
    expect: { output: false },
  },
  {
    description:
      'an instinct enabled for a role the session does not run is not owed',
    given: {
      session,
      version: '0.45.0',
      state: { learner: { 'terms-unkept': 'enabled' as const } },
    },
    expect: { output: false },
  },
  {
    description: 'an empty state is not owed',
    given: { session, version: '0.45.0', state: {} },
    expect: { output: false },
  },
];

describe('isInstinctDaemonSessionOwed', () => {
  TEST_CASES.map((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the predicate is read', () => {
        then('it matches', () => {
          expect(isInstinctDaemonSessionOwed(thisCase.given)).toEqual(
            thisCase.expect.output,
          );
        });
      });
    }),
  );
});
