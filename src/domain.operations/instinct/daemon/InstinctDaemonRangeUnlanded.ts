/**
 * .what = the daemon's memory of one range whose cursor failed to land
 * .why = a range whose cursor store refuses the write would otherwise be asked, billed, and said
 *        again on every tick; this memory, kept apart from the store whose write failed, lets the
 *        tick re-land the cursor alone once the verdict is out, and hold the range past a cap
 */
export interface InstinctDaemonRangeUnlanded {
  /**
   * .what = how many landings of this range were tried and failed
   */
  tries: number;

  /**
   * .what = whether the range's verdict is already settled: in the outbox, or clean
   * .why = a verdict once in the outbox may be said and removed at once; a re-ask would queue it
   *        again, and the seat would hear it twice. so a settled range is never asked again, and
   *        a retry costs one cursor write, no brain bill
   */
  isVerdictIssued: boolean;
}
