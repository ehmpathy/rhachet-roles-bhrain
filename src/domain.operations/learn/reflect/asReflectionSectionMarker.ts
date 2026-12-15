import { createHash } from 'node:crypto';

/**
 * .what = the marker comment that names one reflection's section in a reflection md
 * .why = close appends once: a re-run that finds the marker writes naught. the marker carries
 *        the reflection's identity — its slug plus a digest of its open instant — so a slug
 *        reused after a del or in a second reflection never reads as already landed
 * .note = a digest, never the instant itself, so the md carries no time of day
 */
export const asReflectionSectionMarker = (input: {
  reflection: { slug: string; openedAt: string };
}): string => {
  const digest = createHash('sha256')
    .update(input.reflection.openedAt)
    .digest('hex')
    .slice(0, 8);
  return `<!-- learn.via.reflect:${input.reflection.slug}:${digest} -->`;
};
