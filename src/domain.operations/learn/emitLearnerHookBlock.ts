/**
 * .what = hold the stop with a reason: the reason on stderr, exit 2
 * .why = exit 2 + stderr is the one block channel that survives beside a peer Stop hook. the
 *        hook dispatcher keeps every exit-2 reason and drops the stdout of exit-0 rules, so a
 *        json decision on stdout would vanish on a driver seat whose route.drive also holds.
 *        one sink beside `emitLearnerRefusal` keeps each learner hook from a copy of it
 */
export const emitLearnerHookBlock = (input: { lines: string[] }): void => {
  console.error(input.lines.join('\n'));
  process.exitCode = 2;
};
