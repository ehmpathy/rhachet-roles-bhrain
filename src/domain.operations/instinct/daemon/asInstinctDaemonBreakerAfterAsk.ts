import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonBreaker,
} from './InstinctDaemonRecord';

/**
 * .what = the breaker after one ask: a clean ask closes the count, a fault adds one per tick, and
 *         faults in K ticks in a row open it
 * .why = a login that fails every ask (an absent key, a spent credit) would otherwise burn an ask
 *        per tick forever; once open, it stays open until a human says the env is alive again
 *
 * .note = an open breaker stays open on a clean ask too: only `set --as alive` or a re-enable
 *         closes it, so a lucky ask never masks a login that is still broken
 * .note = a second fault of the same tick adds none: the tick's instincts pour at once, so one
 *         transient outage would otherwise open the breaker in a single burst
 */
export const asInstinctDaemonBreakerAfterAsk = (input: {
  breaker: InstinctDaemonBreaker | null;
  outcome: 'clean' | 'fault';
  faultsToOpen: number;
  tickAt: string;
}): InstinctDaemonBreaker => {
  const prior: InstinctDaemonBreaker = {
    schema: INSTINCT_DAEMON_SCHEMA,
    faults: 0,
    open: false,
    faultedAt: null,
    noticed: [],
    ...input.breaker, // a record written before a field keeps the default for it
  };
  if (prior.open) return prior;
  if (input.outcome === 'clean')
    return { ...prior, faults: 0, faultedAt: null };
  if (prior.faultedAt === input.tickAt) return prior;
  const faults = prior.faults + 1;
  return {
    ...prior,
    faults,
    faultedAt: input.tickAt,
    open: faults >= input.faultsToOpen,
  };
};
