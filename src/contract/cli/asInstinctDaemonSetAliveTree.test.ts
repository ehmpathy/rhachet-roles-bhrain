import { given, then, when } from 'test-fns';

import { asInstinctDaemonSetAliveTree } from './asInstinctDaemonSetAliveTree';

const REASONS = [
  { reason: 'spawned', shown: 'daemon: started' },
  { reason: 'owner-live', shown: 'daemon: already live' },
  {
    reason: 'launch-inflight',
    shown: 'daemon: start under way; a daemon launched moments ago',
  },
  {
    reason: 'not-owed',
    shown:
      'daemon: none started; no registered seat of this version has an instinct on; the next stop of a seat registers it',
  },
  {
    reason: 'budget-spent',
    shown:
      'daemon: none started; the respawn budget is spent this hour, see daemon.log',
  },
] as const;

describe('asInstinctDaemonSetAliveTree', () => {
  REASONS.map((each, index) =>
    given(
      `[case${index + 1}] the findsert settled ${each.reason}, no breaker open`,
      () => {
        when('[t0] set --as alive renders', () => {
          const tree = asInstinctDaemonSetAliveTree({
            reason: each.reason,
            closed: [],
          });

          then('the daemon line names the outcome in words', () => {
            expect(tree).toContain(each.shown);
          });

          then('the breakers line says none was open', () => {
            expect(tree).toContain('breakers: none was open');
          });

          then(
            'only the not-owed zero state names the step that enables a seat',
            () => {
              const step = 'next: enable an instinct with: rhx instinct.of';
              if (each.reason === 'not-owed') expect(tree).toContain(step);
              else expect(tree).not.toContain(step);
            },
          );

          then('the tree matches the snapshot', () => {
            expect(tree).toMatchSnapshot();
          });
        });
      },
    ),
  );

  given(`[case${REASONS.length + 1}] two breakers were open and closed`, () => {
    when('[t0] set --as alive renders', () => {
      const tree = asInstinctDaemonSetAliveTree({
        reason: 'spawned',
        closed: ['claude-b', 'default'],
      });

      then('each closed breaker is a row, the last under └─', () => {
        expect(tree).toContain('└─ breakers closed (2)');
        expect(tree).toContain('├─ claude-b');
        expect(tree).toContain('└─ default');
      });

      then('the tree matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given(
    `[case${REASONS.length + 2}] a clone ran it, so no breaker was touched`,
    () => {
      when('[t0] set --as alive renders', () => {
        const tree = asInstinctDaemonSetAliveTree({
          reason: 'owner-live',
          closed: null,
        });

        then('it says the breakers wait for a human', () => {
          expect(tree).toContain(
            'breakers: left as they stand; a clone cannot close one',
          );
          expect(tree).toContain('a human runs this at their own terminal');
        });

        then('it never claims a close', () => {
          expect(tree).not.toContain('breakers closed');
          expect(tree).not.toContain('none was open');
        });

        then('the tree matches the snapshot', () => {
          expect(tree).toMatchSnapshot();
        });
      });
    },
  );
});
