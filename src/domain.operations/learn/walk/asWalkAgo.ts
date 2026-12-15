/**
 * .what = a span of minutes, as `42m` under two hours, `3h` at or above
 * .why = every due line names a span the same way
 */
export const asWalkAgo = (input: { mins: number }): string =>
  input.mins >= 120
    ? `${Math.round(input.mins / 60)}h`
    : `${Math.round(input.mins)}m`;
