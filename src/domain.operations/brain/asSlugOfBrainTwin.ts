/**
 * the filter segment a tier slug wears by default (the reviewer fleet's floor)
 */
const SEGMENT_OF_FLOOR = 'floor&speed=min50tps&privacy=full';

/**
 * the same floor, fastest qualified host first
 */
const SEGMENT_OF_FLOOR_FASTEST = `${SEGMENT_OF_FLOOR}&sort=throughput`;

/**
 * .what = the slug of a twin that meets the same brain on another host first, or null
 * .why = a lookless answer came from the host the tier tried first (the cheapest). the second
 *        ask rides the same tier, ordered by throughput, so it tries the fastest host first
 *        where the default tried the cheapest. no filter names a host; only the order moves
 *
 * .note = only an openrouter tier slug has a twin. a slug of any other shape, or one that
 *         already names a sort, has none, and the second ask rides the same slug
 */
export const asSlugOfBrainTwin = (input: { slug: string }): string | null => {
  // a tier: openrouter/{author}/{brain}
  if (/^openrouter\/[^/]+\/[^/]+$/.test(input.slug))
    return `${input.slug}/${SEGMENT_OF_FLOOR_FASTEST}`;

  // a tier with its floor spelled out, whatever its promises: the twin adds the sort alone, so
  // a custom floor rides its own promises on a twin too
  if (/^openrouter\/[^/]+\/[^/]+\/floor&[^/]+$/.test(input.slug))
    return input.slug.includes('sort=')
      ? null
      : `${input.slug}&sort=throughput`;

  return null;
};
