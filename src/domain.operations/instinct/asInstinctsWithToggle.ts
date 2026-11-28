import type { InstinctOfRole } from './asInstinctsConfig';
import type { InstinctToggle } from './asInstinctsStateFromText';

/**
 * .what = the instincts a call names, each with its toggle; an instinct absent from the state
 *         reads `disabled`, the default (fulcrum F045)
 * .why = the run and `get` read one list, so the two can never disagree on what is on
 */
export const asInstinctsWithToggle = (input: {
  instincts: InstinctOfRole[];
  slugs: string[];
  toggles: Record<string, InstinctToggle>;
}): Array<InstinctOfRole & { toggle: InstinctToggle }> =>
  input.instincts
    .filter((instinct) => input.slugs.includes(instinct.slug))
    .map((instinct) => ({
      ...instinct,
      toggle: input.toggles[instinct.slug] ?? 'disabled',
    }));
