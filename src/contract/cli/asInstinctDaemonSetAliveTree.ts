/**
 * .what = the findsert's outcome, in words a human acts on
 */
const asDaemonSpawnShown = (input: {
  reason:
    | 'owner-live'
    | 'launch-inflight'
    | 'not-owed'
    | 'budget-spent'
    | 'spawned';
}): string =>
  ({
    'owner-live': 'already live',
    'launch-inflight': 'start under way; a daemon launched moments ago',
    spawned: 'started',
    'not-owed':
      'none started; no registered seat of this version has an instinct on; the next stop of a seat registers it',
    'budget-spent':
      'none started; the respawn budget is spent this hour, see daemon.log',
  })[input.reason];

/**
 * .what = `rhx instinct._.daemon set --as alive` as a tree: the daemon's fate, then the breakers
 * .why = a pure render, so every spawn reason and both breaker shapes are snapped at the unit
 *        grain; a real spawn through the cli is not needed to see what a human reads
 */
export const asInstinctDaemonSetAliveTree = (input: {
  reason:
    | 'owner-live'
    | 'launch-inflight'
    | 'not-owed'
    | 'budget-spent'
    | 'spawned';

  /**
   * .what = the breakers this call closed; null when a clone ran it, so none was touched
   */
  closed: string[] | null;
}): string =>
  input.closed === null
    ? [
        // the vibe states only what the body proves: a clone closes no breaker, whatever the daemon did
        '🦉 the breakers wait for a human',
        '',
        '🫧 instinct._.daemon set --as alive',
        `   ├─ daemon: ${asDaemonSpawnShown({ reason: input.reason })}`,
        '   └─ breakers: left as they stand; a clone cannot close one',
        '      └─ a human runs this at their own terminal, once the brain login (claude) works',
        '',
      ].join('\n')
    : asSetAliveTreeOfHuman({ reason: input.reason, closed: input.closed });

/**
 * .what = the tree a human reads: the daemon's fate, then each breaker it closed
 */
const asSetAliveTreeOfHuman = (input: {
  reason:
    | 'owner-live'
    | 'launch-inflight'
    | 'not-owed'
    | 'budget-spent'
    | 'spawned';
  closed: string[];
}): string => {
  const isZeroState = input.reason === 'not-owed' && input.closed.length === 0;
  return [
    // the vibe follows the outcome: a closed breaker is the one event that lets a login breathe again
    input.closed.length > 0 ? '🦉 the logins breathe again' : '🦉 so it is',
    '',
    '🫧 instinct._.daemon set --as alive',
    `   ├─ daemon: ${asDaemonSpawnShown({ reason: input.reason })}`,
    // an empty daemon with no breaker open is the zero state: name the step that gives it a seat
    ...(isZeroState
      ? [
          '   ├─ breakers: none was open',
          '   └─ next: enable an instinct with: rhx instinct.of --role <role> set --as enabled',
        ]
      : [
          input.closed.length === 0
            ? '   └─ breakers: none was open'
            : `   └─ breakers closed (${input.closed.length})`,
        ]),
    ...input.closed.map(
      (key, index) =>
        `      ${index === input.closed.length - 1 ? '└─' : '├─'} ${key}`,
    ),
    '',
  ].join('\n');
};
