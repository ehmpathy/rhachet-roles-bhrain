/**
 * .what = the outcome of one say, settled: a reach, an unreached clone, or a fault as unreached
 * .why = the say returns an unreached clone (the reach gate's exit 2) as `reached: false`; it
 *        throws only on a genuine fault (rhx absent, a timeout, an unknown exit). that fault is
 *        marked `isFault`, so it is logged as a fault and never read as an absent clone, yet it
 *        still counts a try, so a broken say is bounded by the cap
 */
export const getOneInstinctDaemonSayOutcome = async (input: {
  said: Promise<{ reached: true } | { reached: false; reason: string }>;
}): Promise<
  | { reached: true; isFault: false }
  | { reached: false; reason: string; isFault: boolean }
> =>
  input.said.then(
    (said) => ({ ...said, isFault: false as const }),
    (error: unknown) => ({
      reached: false as const,
      reason: `say faulted: ${error instanceof Error ? error.message : String(error)}`,
      isFault: true,
    }),
  );
