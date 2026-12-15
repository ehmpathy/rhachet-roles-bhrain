/**
 * .what = the minutes from an iso instant to a now in epoch ms
 * .why = the walk hooks measure idle and interval gaps in minutes; the ms→min step is named once
 */
export const asLearnMinsSince = (input: { iso: string; now: number }): number =>
  (input.now - Date.parse(input.iso)) / 60000;
