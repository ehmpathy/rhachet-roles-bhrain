/**
 * .what = run one unit of work while the owner record is beaten on its own clock
 * .why = a tick can outlast the owner lease (serial asks, a prime, a say), and a press that
 *        reads a stale owner spawns a second daemon; a beat every `everyMs` keeps the lease
 *        fresh for as long as the work runs
 *
 * .note = a beat that is refused marks the owner lost, and the caller exits after the work;
 *         a beat that throws is rethrown once the work settles, so the tick's own fault path
 *         logs it and no fault is swallowed
 * .note = beats never overlap: a beat still in flight when the clock fires is not doubled
 */
export const withInstinctDaemonOwnerBeat = async <T>(
  input: {
    beat: () => Promise<{ claimed: boolean }>;
    everyMs: number;
  },
  work: () => Promise<T>,
): Promise<{ result: T; isOwnerLost: boolean }> => {
  // .note = deliberate mutation: the timer's beats report into one record the caller reads once
  const held: { inFlight: boolean; isOwnerLost: boolean; fault: unknown } = {
    inFlight: false,
    isOwnerLost: false,
    fault: null,
  };
  const timer = setInterval(() => {
    if (held.inFlight || held.isOwnerLost || held.fault !== null) return;
    held.inFlight = true;
    input
      .beat()
      .then((beat) => {
        if (!beat.claimed) held.isOwnerLost = true;
      })
      .catch((error: unknown) => {
        held.fault = error;
      })
      .finally(() => {
        held.inFlight = false;
      });
  }, input.everyMs);
  timer.unref();
  const result = await work().finally(() => clearInterval(timer));
  if (held.fault !== null) throw held.fault;
  return { result, isOwnerLost: held.isOwnerLost };
};
