import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = the newest ask of one instinct in a trail, or null where it never asked
 * .why = `get` reads it to tell a dead instinct (its last ask faulted) from a quiet one
 * .note = the meters arrive oldest first, so the last match is the newest
 */
export const asInstinctLastAskOfSlug = (input: {
  meters: InstinctAskMeter[];
  slug: string;
}): InstinctAskMeter | null =>
  [...input.meters]
    .reverse()
    .find((meter) => meter.entry?.slug === input.slug) ?? null;
