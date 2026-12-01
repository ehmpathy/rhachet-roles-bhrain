import type { getOneInstinctDaemonStatus } from '@src/domain.operations/instinct/daemon/getOneInstinctDaemonStatus';

/**
 * .what = the branch glyph of one row among `count` peers
 */
const asBranch = (input: { index: number; count: number }): string =>
  input.index === input.count - 1 ? '└─' : '├─';

/**
 * .what = one session as a branch: its key, then one leaf per fact
 * .why = the read position and the enabled count are the operator's signal of caught up, so each
 *        sits on its own line (rule.require.stdout-is-treestruct)
 */
const asSessionLines = (input: {
  session: Awaited<
    ReturnType<typeof getOneInstinctDaemonStatus>
  >['sessions'][number];
  isLast: boolean;
}): string[] => {
  const { session } = input;
  const trunk = input.isLast ? '   │     ' : '   │  │  ';
  return [
    `   │  ${input.isLast ? '└─' : '├─'} ${session.sessionKey}`,
    `${trunk}├─ version: v${session.version}, roles ${session.roles.join(', ')}`,
    `${trunk}├─ cursor: ${session.cursor}`,
    `${trunk}├─ instincts: ${session.instinctsEnabled} enabled`,
    `${trunk}├─ outbox: ${session.outbox}`,
    `${trunk}└─ clone: ${session.cloneAddr ?? 'none'}`,
  ];
};

/**
 * .what = `rhx instinct._.daemon get` as a tree: owners, sessions, breakers, log tail
 * .why = a pure render, so each shape a human can meet (empty, populated, stale owner, open
 *        breaker) is snapped at the unit grain, with no daemon to stand up
 */
export const asInstinctDaemonGetTree = (input: {
  status: Awaited<ReturnType<typeof getOneInstinctDaemonStatus>>;
  version: string;
}): string => {
  const { status } = input;
  return [
    '🦉 here is what the daemon holds',
    '',
    '🫧 instinct._.daemon get',
    `   ├─ dir: ${status.dir}`,
    `   ├─ version of this tree: v${input.version}`,
    status.owners.some(
      (owner) => owner.version === input.version && owner.isLive,
    )
      ? '   ├─ daemon: live'
      : status.sessions.length === 0
        ? '   ├─ daemon: none; no seat is registered, so the next stop of a seat registers it and starts the daemon'
        : '   ├─ daemon: none; the next stop of a seat starts the daemon, or run: rhx instinct._.daemon set --as alive',
    `   ├─ respawns this hour: ${status.respawns.thisHour} of ${status.respawns.perHour}`,
    '   ├─ spend: rhx instinct._.cost',
    `   ├─ owners (${status.owners.length})`,
    ...status.owners.map(
      (owner, index) =>
        `   │  ${asBranch({ index, count: status.owners.length })} v${owner.version} pid ${owner.pid} ${owner.isLive ? 'live' : 'stale'}, beat ${owner.heartbeatAt}`,
    ),
    '   │',
    `   ├─ sessions (${status.sessions.length})`,
    ...status.sessions.flatMap((session, index) =>
      asSessionLines({
        session,
        isLast: index === status.sessions.length - 1,
      }),
    ),
    '   │',
    `   ├─ breakers (${status.breakers.length})`,
    ...status.breakers.map(
      (breaker, index) =>
        `   │  ${asBranch({ index, count: status.breakers.length })} ${breaker.envKey} ${breaker.open ? 'open' : 'closed'}, ${breaker.faults} faults`,
    ),
    '   │',
    // the count is what `--tail` cut from the log, so the label says these are its newest lines
    `   └─ log tail (${status.logTail.length}), the newest lines of the log`,
    ...status.logTail.map(
      (line, index) =>
        `      ${asBranch({ index, count: status.logTail.length })} ${line}`,
    ),
    '',
  ].join('\n');
};
