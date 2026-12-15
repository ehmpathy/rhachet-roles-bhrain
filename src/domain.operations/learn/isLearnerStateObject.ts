/**
 * .what = whether a parsed state value is a plain object (not null, not an array)
 * .why = every learner state file holds one json object; any other top-level value is drift
 */
export const isLearnerStateObject = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
