/**
 * .what = the calendar date of an iso instant, as `YYYY-MM-DD`
 * .why = a closed walk or reflection names its day; one transformer owns the iso layout, so no
 *        caller slices a timestamp by position
 */
export const asLearnIsoDate = (input: { iso: string }): string =>
  input.iso.slice(0, 'YYYY-MM-DD'.length);
