import { asLearnerRenderStable } from './asLearnerRenderStable';

/**
 * .what = one cli run, as a learner integration suite records it
 */
type Run = { stdout: string; stderr: string; status: number | null };

/**
 * .what = whether a value is a cli run
 */
const isRun = (value: unknown): value is Run =>
  typeof value === 'object' &&
  value !== null &&
  'stdout' in value &&
  typeof value.stdout === 'string';

/**
 * .what = each named run in one case's results; a list of runs is named per index
 */
const asRunsNamed = (input: { runs: object }): [string, Run][] =>
  Object.entries(input.runs).flatMap(([key, value]): [string, Run][] => {
    if (isRun(value)) return [[key, value]];
    if (!Array.isArray(value)) return [];
    return value.flatMap((item, index): [string, Run][] =>
      isRun(item) ? [[`${key}.${index}`, item]] : [],
    );
  });

/**
 * .what = every run in one case's results, with each render masked, for one snapshot
 * .why = every caller-visible render of a learner cli (stdout and stderr, success and refusal,
 *        help and edge) lands in a snapshot, so a reviewer sees the whole surface and drift
 *        fails loud (rule.require.contract-snapshot-exhaustiveness)
 */
export const asLearnerRunsStable = (input: {
  runs: object;
}): Record<string, Run> =>
  Object.fromEntries(
    asRunsNamed(input)
      .map(([key, run]) => [
        key,
        {
          status: run.status,
          stdout: asLearnerRenderStable({ text: run.stdout }),
          stderr: asLearnerRenderStable({ text: run.stderr }),
        },
      ]),
  );
