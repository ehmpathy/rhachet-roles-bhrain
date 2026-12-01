/**
 * .what = the env keys whose breaker this close actually closed
 * .why = a breaker already closed is no news; the human sees only the ones that moved
 */
export const asInstinctDaemonEnvKeysClosed = (input: {
  results: Array<{ envKey: string; closed: boolean }>;
}): string[] =>
  input.results.flatMap((each) => (each.closed ? [each.envKey] : []));
