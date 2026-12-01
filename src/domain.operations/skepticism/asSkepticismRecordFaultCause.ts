/**
 * .what = the cause line of a record parse fault: its message, with no class lead and no bag
 * .why = a fault rides as a leaf of `get`'s tree and as a field of a refusal, each of which has
 *        its own header; helpful-errors writes its class lead and its metadata json into
 *        `.message`, and either one inside a leaf reads as a second error stacked in the first
 */
export const asSkepticismRecordFaultCause = (input: { error: Error }): string =>
  input.error.message
    .replace(/^✋ ConstraintError: /, '')
    .split('\n\n')[0]!
    .trim();
